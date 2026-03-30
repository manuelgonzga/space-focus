import 'react-native-url-polyfill/auto';
import 'react-native-get-random-values';
import { TextEncoder } from 'text-encoding';

if (!globalThis.TextEncoder) {
  globalThis.TextEncoder = TextEncoder;
}

if (!globalThis.window) globalThis.window = {};
if (!globalThis.window.location) globalThis.window.location = { hostname: '' };

if (!globalThis.crypto?.subtle) {
  const { sha256 } = require('@noble/hashes/sha2');
  globalThis.crypto.subtle = {
    digest: async (_algorithm, data) => sha256(new Uint8Array(data)).buffer,
  };
}
