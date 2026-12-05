/**
 * SWR fetcher utilities — the mandatory transport for every API call.
 *
 * - `fetcher`         – GET requests (default SWR fetcher)
 * - `mutationFetcher` – POST requests (use with useSWRMutation)
 * - `putFetcher` / `patchFetcher` / `deleteFetcher` – other mutations
 */

/** Custom error that carries the HTTP status code. */
export class FetchError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "FetchError";
    this.status = status;
  }
}

async function handleResponse<T>(res: Response): Promise<T | undefined> {
  if (!res.ok) {
    const text = await res.text();
    throw new FetchError(text || res.statusText, res.status);
  }
  // 204 No Content (and other empty-body responses) carry no JSON to parse.
  if (res.status === 204) {
    return undefined;
  }
  return res.json() as Promise<T>;
}

/** Standard SWR fetcher for GET requests. */
export const fetcher = async <T>(url: string): Promise<T | undefined> => {
  const res = await fetch(url);
  return handleResponse<T>(res);
};

/**
 * SWR mutation fetcher for POST requests.
 *
 * ```ts
 * const { trigger } = useSWRMutation("/api/items", mutationFetcher<Item>);
 * await trigger({ name: "New Item" });
 * ```
 */
export const mutationFetcher = async <T>(
  url: string,
  { arg, method = "POST" }: { arg: Record<string, unknown>; method?: string },
): Promise<T | undefined> => {
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(arg),
  });
  return handleResponse<T>(res);
};

/** SWR mutation fetcher for PUT requests. */
export const putFetcher = async <T>(
  url: string,
  { arg }: { arg: Record<string, unknown> },
): Promise<T | undefined> => {
  const res = await fetch(url, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(arg),
  });
  return handleResponse<T>(res);
};

/** SWR mutation fetcher for PATCH requests. */
export const patchFetcher = async <T>(
  url: string,
  { arg }: { arg: Record<string, unknown> },
): Promise<T | undefined> => {
  const res = await fetch(url, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(arg),
  });
  return handleResponse<T>(res);
};

/** SWR mutation fetcher for DELETE requests. */
export const deleteFetcher = async <T>(
  url: string,
  { arg }: { arg: Record<string, unknown> },
): Promise<T | undefined> => {
  const res = await fetch(url, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(arg),
  });
  return handleResponse<T>(res);
};
