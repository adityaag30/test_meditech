import { existsSync, linkSync, readFileSync, unlinkSync, writeFileSync } from 'fs';
import { join } from 'path';

interface AppConfig {
  current_date?: string;
}

let clockStart: number | undefined;

/** Epoch ms the clock started at: the same value as the backend's clock_started_at(). */
function clockStartedAtMs(): number {
  const fromEnv = parseFloat(process.env.RL_ENV_CLOCK_STARTED_AT ?? '');
  if (Number.isFinite(fromEnv)) return fromEnv * 1000;
  if (clockStart !== undefined) return clockStart;
  const path = process.env.RL_ENV_CLOCK_FILE || '/tmp/rl-env-clock-started-at';
  const tmp = `${path}.${process.pid}`;
  let started = NaN;
  try {
    writeFileSync(tmp, (Date.now() / 1000).toFixed(3));
    try {
      linkSync(tmp, path); // atomic and exclusive: the first process's start wins
    } catch {
      // another process started the clock
    }
    unlinkSync(tmp);
    started = parseFloat(readFileSync(path, 'utf-8')) * 1000;
  } catch {
    // no shared file: this process keeps its own start
  }
  clockStart = Number.isFinite(started) ? started : Date.now();
  return clockStart;
}

/** A stamp without a zone is UTC, as the backend reads it. */
function parseAnchorMs(stamp: string): number {
  const text = stamp.trim();
  const naive = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(text);
  return Date.parse(naive ? `${text.replace(' ', 'T')}Z` : text);
}

/**
 * Returns an inline JS script string that patches the global `Date` constructor
 * so the page's clock starts at current_date and runs from there, in step with
 * the backend. Meant to be injected via <script dangerouslySetInnerHTML> in
 * <head> so it runs before hydration.
 *
 * Priority: RL_ENV_CURRENT_DATE env var > app.config current_date > real system time.
 * Returns empty string when current_date is unset — no patch applied.
 * This is a server-only utility (uses fs.readFileSync).
 */
export function getDateOverrideScript(): string {
  try {
    // Priority: RL_ENV_CURRENT_DATE env var > app.config current_date
    const envDate = process.env.RL_ENV_CURRENT_DATE || process.env.CURRENT_DATE;

    let currentDate: string | undefined = envDate;
    if (!currentDate) {
      // app.config is at repo root. cwd may be frontend/ or repo root.
      const fromFrontend = join(process.cwd(), '..', 'app.config');
      const fromRoot = join(process.cwd(), 'app.config');
      const configPath = existsSync(fromFrontend) ? fromFrontend : fromRoot;
      const raw = readFileSync(configPath, 'utf-8');
      const config: AppConfig = JSON.parse(raw);
      currentDate = config.current_date;
    }

    if (!currentDate) return '';
    const offsetMs = parseAnchorMs(currentDate) - clockStartedAtMs();
    if (!Number.isFinite(offsetMs)) return '';

    // The server's reference now, less the browser's: a skewed browser clock cannot shift it.
    return `(function(){
  var _O=Date;
  var _o=${Date.now() + offsetMs}-_O.now();
  function _n(){return _O.now()+_o;}
  function D(){
    var a=arguments;
    if(!(this instanceof D))return new _O(_n()).toString();
    var r;
    if(a.length===0){r=new _O(_n())}
    else if(a.length===1){r=new _O(a[0])}
    else if(a.length===2){r=new _O(a[0],a[1])}
    else if(a.length===3){r=new _O(a[0],a[1],a[2])}
    else if(a.length===4){r=new _O(a[0],a[1],a[2],a[3])}
    else if(a.length===5){r=new _O(a[0],a[1],a[2],a[3],a[4])}
    else if(a.length===6){r=new _O(a[0],a[1],a[2],a[3],a[4],a[5])}
    else{r=new _O(a[0],a[1],a[2],a[3],a[4],a[5],a[6])}
    return r;
  }
  D.prototype=_O.prototype;
  D.now=_n;
  D.parse=_O.parse;
  D.UTC=_O.UTC;
  D.prototype.constructor=D;
  window.Date=D;
})();`;
  } catch {
    return '';
  }
}
