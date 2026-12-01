// Sealing and checking use the browser's built-in encryption. Browsers only
// switch that on for secure pages: https, or localhost on the same computer.
// A phone opening http://192.168.x.x during development does not qualify.

/** True when the browser has withheld its encryption tools from this page. */
export function cryptoUnavailable(): boolean {
  return typeof globalThis.crypto === "undefined" || !globalThis.crypto.subtle
}
