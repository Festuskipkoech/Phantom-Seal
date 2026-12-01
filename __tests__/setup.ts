// Node 20+ exposes globalThis.crypto. Shim window so the crypto/keyfile modules work in tests.
(globalThis as unknown as Record<string, unknown>).window = globalThis;
