export const concatMessages = <T extends string | Uint8Array>(
  messages: T[]
): T => {
  const first = messages[0];
  if (first instanceof Uint8Array) {
    return Buffer.concat(messages as Uint8Array[]) as unknown as T;
  }
  if (typeof first === 'string') {
    return (messages as string[]).reduce((all, one) => all + one, '') as T;
  }
  throw new Error(
    `dont know what to do with message of type ${typeof first}:${first}`
  );
};
