interface StringResult {
  type: 'string';
  value: string;
}

interface BooleanResult {
  type: 'boolean';
  value: boolean;
}

interface NumberResult {
  type: 'number';
  value: number;
  unit: string | null;
}

type Result = StringResult | BooleanResult | NumberResult;

export interface ExportedResult {
  // Block ID
  id: string;
  varName: string;
  result: Result;
}
