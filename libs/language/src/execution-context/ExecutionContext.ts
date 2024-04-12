import type {
  ExecutionContextType,
  SymbolStream,
} from './ExecutionContextType';
import { UnknownSymbolStream } from './UnknownSymbolStream';

export class ExecutionContext implements ExecutionContextType {
  private symbolStreams: Map<string, SymbolStream> = new Map();
  private parent?: ExecutionContextType;

  constructor(parent?: ExecutionContextType) {
    this.parent = parent;
  }

  getSymbolStream(symbol: string): SymbolStream {
    return (
      this.symbolStreams.get(symbol) ??
      this.parent?.getSymbolStream(symbol) ??
      UnknownSymbolStream
    );
  }

  setSymbolStream(symbol: string, stream: SymbolStream): void {
    this.symbolStreams.set(symbol, stream);
  }

  removeSymbolStream(symbol: string): void {
    this.symbolStreams.delete(symbol);
  }

  subContext(): ExecutionContextType {
    return new ExecutionContext(this);
  }
}
