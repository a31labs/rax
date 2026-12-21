// Creating an Intl formatter loads locale data and costs ~50x more than formatting with one, so formatters are shared.
// ponytail: cleared at MAX entries, because a server may pass request locales (unbounded set); swap for an LRU if a real app hits the cap
const MAX = 256;
const cache = new Map<string, unknown>();

type Ctor<T, O> = new (locale?: string, options?: O) => T;

/** A shared `new Ctor(locale, options)`. With no locale or timeZone it keeps the defaults of its first call. */
export function intl<T, O>(Ctor: Ctor<T, O>, locale?: string, options?: O): T {
  const key = `${Ctor.name}|${locale ?? ""}|${JSON.stringify(options ?? {})}`;
  let f = cache.get(key) as T | undefined;
  if (!f) {
    if (cache.size >= MAX) cache.clear();
    cache.set(key, (f = new Ctor(locale, options)));
  }
  return f;
}
