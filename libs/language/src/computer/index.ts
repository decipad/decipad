import type { Result } from '../result';
import type {
  ComputeRequest,
  ComputeResponse,
  ComputePanic,
  ParsedBlock,
  IdentifiedResult,
  InBlockResult,
  Program,
  ProgramBlock,
  ValueLocation,
  UnparsedBlock,
} from './types';
import { Computer } from './Computer';

export { isSyntaxError, isBracketError } from './utils';

export { Computer };

export { serializeResult } from '../result';

export type {
  ComputeRequest,
  ComputeResponse,
  ComputePanic,
  InBlockResult,
  IdentifiedResult,
  ParsedBlock,
  Program,
  ProgramBlock,
  Result,
  ValueLocation,
  UnparsedBlock,
};
