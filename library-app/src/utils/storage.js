const KEY = "library-data-v1";
export const readSaved = async () => {
  try {
    if (window.storage) return (await window.storage.get(KEY)).value;
    return window.localStorage.getItem(KEY);
  } catch (e) {
    if (e.code === "read_failed") throw e;
    return null;
  }
};
export const writeSaved = async (value) => {
  try {
    if (window.storage) await window.storage.set(KEY, value);
    else window.localStorage.setItem(KEY, value);
  } catch (e) { console.error("Could not save", e); }
};
// Keeps passwords out of saved data as plain text. This is not a substitute for server-side security.
export const hash = async (email, password) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${email}:${password}`)))]
  .map((x) => x.toString(16).padStart(2, "0")).join("");
