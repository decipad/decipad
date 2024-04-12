import type { BehaviorSubject } from 'rxjs';
import type { Type, Value } from '..';

export type Stream<T> = BehaviorSubject<T>;

export interface SymbolStream {
  typeStream: Stream<Type>;
  valueStream: Stream<Value.Value>;
}

export interface ExecutionContextType {
  getSymbolStream(symbol: string): SymbolStream;
  setSymbolStream(symbol: string, stream: SymbolStream): void;
  removeSymbolStream(symbol: string): void;
  subContext(): ExecutionContextType;
}
