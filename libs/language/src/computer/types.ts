import { InferError, Type } from '../type';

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

export type ValueLocation = [blockIdx: number, statementIdx: number];

export interface ComputeRequest {
  program: Parser.UnparsedBlock[];
  locations: ValueLocation[];
}

export interface ParsedComputeRequest {
  program: AST.Block[];
  locations: ValueLocation[];
}

export interface ComputeResult {
  type: 'compute-result';
  location: ValueLocation;
  value: any | null; // TODO Interpreter.Result is not exportable
  valueType: Type;
}

export interface ComputeError {
  type: 'compute-error';
  message: string;
  location: ValueLocation;
  typeErrorCause?: InferError;
}

export interface ComputePanic {
  type: 'compute-panic';
  message?: string;
}
