import { AST } from '../parser';
import { Value } from '../value';

export type SymbolMap = Map<string, AST.Node>;

export class Scope {
  private parent?: Scope;
  private symbolToNode = new Map<string, AST.Node>();
  private symbolToValue = new Map<string, Value>();

  constructor(parent?: Scope) {
    this.parent = parent;
  }

  set(symbol: string, node: AST.Node) {
    node.scope = this;
    this.symbolToNode.set(symbol, node);
  }

  has(symbol: string): boolean {
    return this.symbolToNode.has(symbol) || this.parent?.has(symbol) || false;
  }

  get(symbol: string): AST.Node | undefined {
    const n = this.symbolToNode.get(symbol);
    if (!n && this.parent) {
      return this.parent.get(symbol);
    }
    return n;
  }

  getValue(symbol: string): Value | undefined {
    return this.symbolToValue.has(symbol)
      ? this.symbolToValue.get(symbol)
      : this.get(symbol)?.value;
  }

  setValue(symbol: string, value: Value) {
    this.symbolToValue.set(symbol, value);
  }

  getAllWithNoRecursion(): SymbolMap {
    return new Map(this.symbolToNode);
  }

  isRoot(): boolean {
    return this.parent == null;
  }
}
