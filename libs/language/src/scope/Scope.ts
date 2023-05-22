import { AST } from '../parser';

export class Scope {
  private parent?: Scope;
  private symbols = new Map<string, AST.Node>();

  constructor(parent?: Scope) {
    this.parent = parent;
  }

  set(symbol: string, node: AST.Node) {
    node.scope = this;
    this.symbols.set(symbol, node);
  }

  get(symbol: string): AST.Node | undefined {
    const n = this.symbols.get(symbol);
    if (!n && this.parent) {
      return this.parent.get(symbol);
    }
    return n;
  }
}
