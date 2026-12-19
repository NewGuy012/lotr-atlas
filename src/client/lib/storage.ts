const MAX_STORAGE_BYTES = 32_768;
export const MAX_STORED_ITEMS = 128;

export function readStorageRaw(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    return raw && raw.length <= MAX_STORAGE_BYTES ? raw : null;
  } catch {
    return null;
  }
}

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

export function readStorageJson(key: string): unknown {
  const raw = readStorageRaw(key);
  if (!raw) return undefined;
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

export function writeStorageJson(key: string, value: unknown): void {
  try {
    writeStorageRaw(key, JSON.stringify(value));
  } catch {
    // Ignore serialization errors.
  }
}

export function sanitizeIdList<T extends string>(
  raw: unknown,
  isValid: (value: string) => value is T,
): T[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<T>();
  const limit = Math.min(raw.length, MAX_STORED_ITEMS);
  for (let i = 0; i < limit; i++) {
    const item: unknown = raw[i];
    if (typeof item === "string" && isValid(item)) seen.add(item);
  }
  return Array.from(seen);
}

export function loadStoredSet<T extends string>(
  key: string,
  validIds: ReadonlySet<string>,
): Set<T> {
  return new Set(
    sanitizeIdList(readStorageJson(key), (value): value is T =>
      validIds.has(value),
    ),
  );
}

export function saveStoredSet(key: string, values: ReadonlySet<string>): void {
  writeStorageJson(key, Array.from(values));
}
