export function assert(
  condition: boolean,
  message = 'Assertion failed'
): asserts condition {
  if (condition) {
    return;
  }

  throw new Error(message);
}
