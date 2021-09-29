import { TextEncoder, TextDecoder } from 'util';

// Needed for arrow
if (!global.TextEncoder) {
  global.TextEncoder = TextEncoder;
  // @ts-expect-error Node's version is a good enough polyfill
  global.TextDecoder = TextDecoder;
}
