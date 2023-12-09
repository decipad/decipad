import { OneResult } from './Result';

export interface Value {
  getData(): Promise<OneResult>;
}

export type ValueGenerator = AsyncGenerator<Value>;

export type ValueGeneratorFunction = (
  start?: number,
  end?: number
) => AsyncGenerator<Value>;
