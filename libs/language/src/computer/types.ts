import { Type } from '../type';

export interface IdentifiedBlock {
  type: 'identified-block';
  id: string;
  source: string;
  block: AST.Block;
}

export interface IdentifiedError {
  type: 'identified-error';
  id: string;
  source: string;
  error: Error;
}

export type ValueLocation = [blockId: string, statementIdx: number];

export interface ComputeRequest {
  program: Parser.UnparsedBlock[];
  subscriptions?: string[];
  cursorPos?: ValueLocation | null;
}

export interface ParsedComputeRequest {
  program: AST.Block[];
  locations: ValueLocation[];
}

// User facing
export interface ComputePanic {
  type: 'compute-panic';
  message?: string;
}

export interface ComputeResponse {
  type: 'compute-response';
  updates: IdentifiedResult[];
  cursorLocation: ValueLocation | null;
}

export interface IdentifiedResult {
  blockId: string;
  isSyntaxError: boolean;
  results: InBlockResult[];
}

export interface InBlockResult {
  blockId: string;
  statementIndex: number;
  value: any | null; // TODO Interpreter.Result is not exportable
  valueType: Type;
}
