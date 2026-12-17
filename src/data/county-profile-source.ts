/** Bound both headers and body while distinguishing source failure from a valid absence. */
export async function readCountySource<T>(
  url: string | URL,
  accept: string,
  read: (response: Response) => Promise<T>,
  timeoutMs = 5_000,
  request = fetch,
): Promise<T> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      Promise.resolve().then(async () => {
        const response = await request(url, { headers: { accept }, signal: controller.signal });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return read(response);
      }),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          const error = new Error('County authority source deadline exceeded');
          error.name = 'TimeoutError';
          reject(error);
          controller.abort(error);
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

/** Coalesce in-flight requests but never retain a rejected source indefinitely. */
export function retryableCountySource<T>(label: string, read: () => Promise<T>, now = Date.now) {
  let pending: Promise<T> | undefined;
  let retryAfter = 0;
  return () => {
    if (retryAfter && now() >= retryAfter) {
      pending = undefined;
      retryAfter = 0;
    }
    pending ??= Promise.resolve().then(read).catch(error => {
      retryAfter = now() + 30_000;
      const reason = error instanceof Error && /^(?:HTTP \d{3}|County authority source deadline exceeded|No county records returned)$/.test(error.message)
        ? error.message : 'source transport or format failure';
      console.warn(`County profile optional source unavailable (${label}): ${reason}; retaining verified fallbacks only`);
      throw error;
    });
    return pending;
  };
}
