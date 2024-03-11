import { OneResult } from '../Result';
import type { Value } from './Value';

export interface TreeColumn {
  name: string;
  aggregation?: Value;
}
export class Tree implements Value {
  root: Value;
  children: Tree[];
  columns: TreeColumn[];

  constructor(root: Value, children: Tree[], columns: TreeColumn[]) {
    this.root = root;
    this.children = children;
    this.columns = columns;
  }
  async getData(): Promise<OneResult> {
    throw new Error('Method not implemented.');
  }

  static empty(root: Value) {
    return new Tree(root, [], []);
  }

  static from(root: Value, children: Tree[], columns: TreeColumn[]) {
    return new Tree(root, children, columns);
  }
}
