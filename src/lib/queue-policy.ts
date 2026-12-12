// Retry policy for the offline queue — pure, unit-tested.
/** Exponential backoff: 5 s, 10 s, 20 s … capped at 10 min. */
export const nextDelayMs = (tries: number) => Math.min(10 * 60_000, 5000 * 2 ** Math.max(0, tries - 1));

/** Client errors that will never succeed on retry (bad data, wrong society). 401 is retried after re-login; 408/429 are transient. */
export const shouldDrop = (status: number) => status >= 400 && status < 500 && ![401, 408, 429].includes(status);
