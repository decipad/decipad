import { identity } from '@decipad/utils';
import type {
  RPCMethodName,
  TRPCArgEncoder,
  TRPCArgEncoders,
} from '../types/rpc';
import { encodeComputeDeltaRequest } from './encodeComputeDeltaRequest';

export const argEncoders: TRPCArgEncoders = {
  expressionResult: identity,
  getStatement: identity,
  variableExists: identity,
  getAvailableIdentifier: identity,
  getSymbolDefinedInBlock: identity,
  getNamesDefined: identity,
  expressionType: identity,
  pushComputeDelta: async ([req]) => [await encodeComputeDeltaRequest(req)],
  computeDeltaRequest: async ([req]) => [await encodeComputeDeltaRequest(req)],
  getUnitFromText: identity,
  flush: identity,
};

export const createRPCArgEncoder = <TMethodName extends RPCMethodName>(
  methodName: TMethodName
): TRPCArgEncoder<TMethodName> => argEncoders[methodName];
