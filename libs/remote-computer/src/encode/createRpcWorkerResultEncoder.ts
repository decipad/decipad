import type {
  RPCMethodName,
  TRPCResultEncoder,
  TRPCResultEncoders,
} from '../types/rpc';

export const resultDecoders: TRPCResultEncoders = {};

export const createRPCWorkerResultEncoder = <TMethodName extends RPCMethodName>(
  methodName: TMethodName
): TRPCResultEncoder<TMethodName> => resultDecoders[methodName];
