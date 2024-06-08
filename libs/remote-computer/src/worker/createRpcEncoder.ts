import type { RemoteValueStore } from '@decipad/remote-computer-worker/client';
import type { RPCMethodName, TRPCClientHandler } from '../types/rpc';

export type ExposeRPC = <TMethodName extends RPCMethodName>(
  methodName: string,
  handler: TRPCClientHandler<TMethodName>
) => void;

export const createWorkerHandler = <TMethodName extends RPCMethodName>(
  store: RemoteValueStore,
  methodName: TMethodName
): TRPCWorkerHandler<TMethodName> => {};
