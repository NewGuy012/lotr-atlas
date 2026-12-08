const MAX_STORAGE_BYTES = 32_768;

/** Safely read a bounded string from localStorage. */
export function readStorageRaw(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    return raw && raw.length <= MAX_STORAGE_BYTES ? raw : null;
  } catch {
    return null;
  }
}

/** Safely write or remove a bounded string in localStorage. */
export function writeStorageRaw(key: string, value: string | null): void {
  if (typeof window === "undefined") return;
  try {
    if (value === null) {
      window.localStorage.removeItem(key);
    } else if (value.length <= MAX_STORAGE_BYTES) {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
}

/** Safely parse a bounded JSON value from localStorage. */
export function readStorageJson(key: string): unknown {
  const raw = readStorageRaw(key);
  if (!raw) return undefined;
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

/** Safely serialize and persist a JSON value in localStorage. */
export function writeStorageJson(key: string, value: unknown): void {
  try {
    writeStorageRaw(key, JSON.stringify(value));
  } catch {
    // Ignore serialization errors.
  }
}
