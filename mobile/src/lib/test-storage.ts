/** In-memory AsyncStorage for unit tests (vi.mock in each test file). Not imported by the app. */
export function memoryStorage() {
  const m = new Map<string, string>();
  return {
    map: m,
    getItem: async (k: string) => m.get(k) ?? null,
    setItem: async (k: string, v: string) => void m.set(k, v),
    removeItem: async (k: string) => void m.delete(k),
    multiRemove: async (ks: string[]) => ks.forEach((k) => m.delete(k)),
  };
}
