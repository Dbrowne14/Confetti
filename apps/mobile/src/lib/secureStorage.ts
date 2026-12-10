import * as SecureStore from "expo-secure-store";

// Session storage for Supabase in the iOS Keychain / Android Keystore.
// SecureStore values should stay under ~2 KB, and a Supabase session is
// usually larger, so each value is split into chunks: `<key>.0`, `<key>.1`,
// ... plus `<key>.n` holding the count (written last, so a half-written
// value reads as missing rather than corrupt).

const CHUNK_SIZE = 1800;
const options: SecureStore.SecureStoreOptions = {
  // Readable after the first unlock, so the session can refresh while the
  // phone is locked; never synced to other devices or backups.
  keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
};

const countKey = (key: string) => `${key}.n`;
const chunkKey = (key: string, index: number) => `${key}.${index}`;

const readCount = async (key: string) => {
  const raw = await SecureStore.getItemAsync(countKey(key), options);
  const count = raw === null ? 0 : Number(raw);
  return Number.isInteger(count) && count > 0 ? count : 0;
};

export const secureStorage = {
  async getItem(key: string): Promise<string | null> {
    const count = await readCount(key);
    if (count === 0) return null;
    const chunks = await Promise.all(
      Array.from({ length: count }, (_, i) => SecureStore.getItemAsync(chunkKey(key, i), options)),
    );
    return chunks.some((chunk) => chunk === null) ? null : chunks.join("");
  },

  async setItem(key: string, value: string): Promise<void> {
    await secureStorage.removeItem(key);
    const count = Math.max(1, Math.ceil(value.length / CHUNK_SIZE));
    for (let i = 0; i < count; i++) {
      await SecureStore.setItemAsync(
        chunkKey(key, i),
        value.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE),
        options,
      );
    }
    await SecureStore.setItemAsync(countKey(key), String(count), options);
  },

  async removeItem(key: string): Promise<void> {
    const count = await readCount(key);
    await SecureStore.deleteItemAsync(countKey(key), options);
    await Promise.all(
      Array.from({ length: count }, (_, i) => SecureStore.deleteItemAsync(chunkKey(key, i), options)),
    );
  },
};
