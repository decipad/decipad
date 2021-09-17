export const messageSync = 0;
export const messageAwareness = 1;
// const messageAuth = 2

export type SendFunction = (conn: string, m: Uint8Array) => Promise<void>;
export type BroadcastFunction = (
  from: string,
  conn: string,
  m: Uint8Array
) => Promise<void>;
