import type {
  RPCMethodName,
  TRPCArgDecoder,
  TRPCArgDecoders,
} from '../types/rpc';

export const argDecoders: TRPCArgDecoders = {};

export const createRPCWorkerArgDecoder = <TMethodName extends RPCMethodName>(
  methodName: TMethodName
): TRPCArgDecoder<TMethodName> => argDecoders[methodName];
