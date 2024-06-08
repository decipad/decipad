import type {
  RPCMethodName,
  TRPCArgEncoder,
  TRPCArgEncoders,
} from '../types/rpc';

export const argEncoders: TRPCArgEncoders = {};

export const createRPCArgEncoder = <TMethodName extends RPCMethodName>(
  methodName: TMethodName
): TRPCArgEncoder<TMethodName> => argEncoders[methodName];
