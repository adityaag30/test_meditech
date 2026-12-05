#!/usr/bin/env python3
"""Summarise a video-scoper output folder for the video-* build skills.

    python3 scope_index.py <scope-dir>                       readable summary
    python3 scope_index.py <scope-dir> --json                the same as JSON
    python3 scope_index.py <scope-dir> --app-prefix /app/    override the detected app area

Works for any recording: the app's host and path area are detected from the pages' URLs (the
host most pages are on, and the first path segment most of them share, e.g. /sales/ or
/projects/; "/" when they share none). Pages elsewhere are external.

Prints: units (DPR, content_top, viewport), the page -> route-template map (URL variants of one
route grouped together), external pages (not part of the app), shared chrome (element labels that
repeat on most app pages), overlay states per page, and the flows per page with confidence.
Standard library only.
"""

from __future__ import annotations

import json
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path
from urllib.parse import urlsplit

LOW_CONFIDENCE = 0.6


def read_json(p: Path, default=None):
    try:
        return json.loads(p.read_text())
    except (OSError, ValueError):
        return default


def spec_url(page_dir: Path) -> str | None:
    """The `URL:` line of spec.md (used when Stage 2 could not read the address bar)."""
    try:
        for line in page_dir.joinpath("spec.md").read_text().splitlines()[:6]:
            if line.lower().startswith("url:"):
                url = line.split(":", 1)[1].strip().strip("`")
                m = re.search(r"[\w.-]+\.\w+/[^\s`()]*", url)
                return m.group(0) if m else None
    except OSError:
        pass
    return None


def is_id_segment(seg: str) -> bool:
    """Path segments that are record ids rather than route names."""
    return bool(re.search(r"\d", seg)) or len(seg) > 24 or "," in seg


def route_template(url: str) -> tuple[str, str]:
    """('example.com', '/app/item/[id]') from an address-bar URL."""
    parts = urlsplit(url if "://" in url else "https://" + url)
    segs = [s for s in parts.path.split("/") if s]
    out = ["[id]" if is_id_segment(s) else s for s in segs]
    return parts.netloc, "/" + "/".join(out)


def detect_app_area(page_urls: dict[str, list[str]]) -> tuple[str | None, str]:
    """(main host, app path prefix) from the pages' first URLs."""
    hosts: Counter = Counter()
    firsts: Counter = Counter()
    parsed = []
    for urls in page_urls.values():
        if not urls:
            continue
        rt = [(h.removeprefix("www."), tpl) for h, tpl in map(route_template, urls)]
        parsed.append(rt)
        hosts.update({h for h, _ in rt})        # every host a page was seen on, once per page
    if not hosts:
        return None, "/"
    main_host = hosts.most_common(1)[0][0]
    on_host = [next(tpl for h, tpl in rt if h == main_host) for rt in parsed if any(h == main_host for h, _ in rt)]
    for tpl in on_host:
        seg = tpl.strip("/").split("/")[0]
        if seg and seg != "[id]":
            firsts[seg] += 1
    if firsts:
        seg, n = firsts.most_common(1)[0]
        if n >= 0.6 * len(on_host) and n >= 2:
            return main_host, f"/{seg}/"
    return main_host, "/"


def main() -> int:
    if len(sys.argv) < 2:
        print(__doc__)
        return 2
    root = Path(sys.argv[1]).expanduser().resolve()
    as_json = "--json" in sys.argv[2:]
    prefix_arg = None
    if "--app-prefix" in sys.argv:
        i = sys.argv.index("--app-prefix")
        prefix_arg = sys.argv[i + 1] if i + 1 < len(sys.argv) else None
    idx = read_json(root / "pages" / "index.json")
    flows = read_json(root / "flows.json")
    missing = [str(p) for p, v in ((root / "pages/index.json", idx), (root / "flows.json", flows)) if v is None]
    if missing:
        print(f"not a finished video-scoper output: missing {', '.join(missing)}", file=sys.stderr)
        return 1
    pages = idx["pages"]
    no_spec = [p["page_id"] for p in pages if not (root / "pages" / p["page_id"] / "spec.md").exists()]

    # Units: video px -> CSS px.
    frames = read_json(root / "frames" / "index.json", [])
    width = None
    first_shot = next(iter(sorted((root / "pages").glob("*/screenshots/*.png"))), None)
    if first_shot:
        with open(first_shot, "rb") as fh:   # PNG IHDR: width/height at bytes 16..24
            head = fh.read(24)
        width = int.from_bytes(head[16:20], "big")
    sources = read_json(root / "sources.json", []) or []
    if sources and sources[0].get("width"):   # merged scope: units of the first recording
        width = sources[0]["width"]
    dpr = 2 if width and width >= 2560 else 1
    for s in sources:   # each merged recording has its own scale
        w = s.get("width")
        s["dpr_assumed"] = (2 if w >= 2560 else 1) if w else None
    vh = next((p["viewport_h"] for p in pages if p.get("viewport_h")), None)
    units = {
        "video_width": width, "dpr_assumed": dpr, "content_top_video_px": idx.get("content_top"),
        "viewport_css": [width // dpr if width else None, vh // dpr if vh else None],
        "rule": "CSS px = video px / DPR; page content starts content_top video px below the frame top",
    }

    # Routes.
    page_urls: dict[str, list[str]] = {}
    url_src: dict[str, str] = {}
    for p in pages:
        urls = p.get("urls") or []
        url_src[p["page_id"]] = "address bar"
        if not urls and spec_url(root / "pages" / p["page_id"]):
            urls, url_src[p["page_id"]] = [spec_url(root / "pages" / p["page_id"])], "spec.md URL line"
        page_urls[p["page_id"]] = urls
    main_host, app_prefix = detect_app_area(page_urls)
    if prefix_arg:
        app_prefix = "/" + prefix_arg.strip("/") + "/" if prefix_arg.strip("/") else "/"
    routes: dict[str, dict] = {}
    external: list[dict] = []
    page_route: dict[str, str] = {}
    for p in pages:
        pid = p["page_id"]
        urls, src = page_urls[pid], url_src[pid]
        if not urls:
            external.append({"page_id": pid, "reason": "no URL known", "name": p.get("name")})
            continue
        # prefer a URL on the main host (OCR sometimes misreads the host in a few frames)
        url0 = next((u for u in urls if route_template(u)[0].removeprefix("www.") == main_host), urls[0])
        host, tpl = route_template(url0)
        in_app = host.removeprefix("www.") == main_host and (tpl + "/").startswith(app_prefix)
        if in_app and p.get("screen"):
            # one URL shows several screens (told apart by their header title): one route per screen
            segs = tpl.split("/")
            while segs and segs[-1] == "[id]":
                segs.pop()
            tpl = "/".join(segs).rstrip("/") + "/" + pid
        if not in_app:
            external.append({"page_id": pid, "url": urls[0], "route": host + tpl})
            continue
        r = routes.setdefault(tpl, {"route": tpl, "next_dir": "frontend/app" + tpl, "pages": [], "urls": []})
        r["pages"].append({"page_id": pid, "url_source": src, "screen": p.get("screen"), "states": sorted(p.get("states", {})),
                           "scrolled": p.get("scrolled", p.get("has_full")), "seen_at": p.get("seen_at", [])})
        r["urls"] += [u for u in urls if u not in r["urls"]][:4]
        page_route[pid] = tpl

    # Shared chrome: labels present on most app pages.
    label_pages: dict[str, set] = defaultdict(set)
    app_pages = list(page_route)
    for pid in app_pages:
        els = read_json(root / "pages" / pid / "elements.json", []) or []
        for e in els:
            if e.get("state") in (None, "default") and e.get("label"):
                label_pages[e["label"].strip()].add(pid)
    need = max(2, int(0.6 * len(app_pages)))
    shared = sorted(((lbl, len(ps)) for lbl, ps in label_pages.items() if len(ps) >= need), key=lambda x: -x[1])

    # Flows.
    by_page: dict[str, list] = defaultdict(list)
    for f in flows:
        by_page[f["from_page"]].append({
            "t": f["timestamp_str"], "from_state": f["from_state"], "action": f["action"],
            "element": f.get("element_id"), "label": f.get("element_label"),
            "to": f"{f['to_page']}/{f['to_state']}", "to_route": page_route.get(f["to_page"], "external"),
            "confidence": f["confidence"], "review": f["confidence"] < LOW_CONFIDENCE or not f.get("element_id"),
        })
    actions = Counter(f["action"] for f in flows)

    out = {
        "scope_dir": str(root), "app_host": main_host, "app_prefix": app_prefix,
        "route_group_dir": "frontend/app" + app_prefix.rstrip("/"), "pages": len(pages), "pages_without_spec": no_spec, "units": units,
        "routes": list(routes.values()), "external_pages": external,
        "shared_chrome_labels": [{"label": l, "pages": n} for l, n in shared],
        "flows_total": len(flows), "flows_by_action": dict(actions),
        "flows_to_review": sum(1 for fs in by_page.values() for f in fs if f["review"]),
        "flows_by_page": by_page, "frames": len(frames), "sources": sources,
    }
    if as_json:
        print(json.dumps(out, indent=2))
        return 0

    print(f"# Scope: {root}\n")
    print(f"{len(pages)} pages, {len(frames)} keyframes, {len(flows)} flows")
    if no_spec:
        print(f"!! pages without spec.md (run /write-specs first): {', '.join(no_spec)}")
    print(f"\n## Units\nvideo width {width}px -> assume DPR {dpr}; content_top {idx.get('content_top')} video px; "
          f"viewport ≈ {units['viewport_css'][0]}×{units['viewport_css'][1]} CSS px\n{units['rule']}")
    if len(sources) > 1:
        print("\n## Recordings merged (frame / screenshot names start with the tag, except s1)")
        for s in sources:
            print(f"- {s['tag']}: {s.get('path')} ({s.get('width')}px wide -> DPR {s.get('dpr_assumed')}; "
                  f"content_top {s.get('content_top', idx.get('content_top'))}; merged {s.get('merged_at') or 'original'})")
    print(f"\n## App area\nhost {main_host}, path prefix {app_prefix} (override with --app-prefix); "
          f"shared layout goes in {out['route_group_dir'] or 'frontend/app'}/layout.tsx")
    print("\n## Routes (build these)")
    for r in routes.values():
        print(f"- {r['route']}  ->  {r['next_dir']}/page.tsx")
        for pg in r["pages"]:
            st = f" states: {', '.join(pg['states'])}" if pg["states"] else ""
            print(f"    page {pg['page_id']} (URL from {pg['url_source']}){st}")
    print("\n## External pages (render links to them as visible, inert links; do not build)")
    for e in external:
        print(f"- {e['page_id']}: {e.get('route') or e.get('reason')}")
    print(f"\n## Shared chrome (labels on ≥{need} of {len(app_pages)} app pages)")
    for l, n in shared:
        print(f"- \"{l}\" ({n} pages)")
    print(f"\n## Flows ({dict(actions)}; {out['flows_to_review']} need review: confidence < {LOW_CONFIDENCE} "
          "or no element)")
    for pid, fs in by_page.items():
        print(f"\n### from {pid} ({page_route.get(pid, 'external')})")
        for f in fs:
            el = f["element"] or "—"
            flag = "  ⚠ review" if f["review"] else ""
            print(f"- {f['t']} [{f['from_state']}] {f['action']} {el} -> {f['to']} ({f['confidence']:.2f}){flag}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
