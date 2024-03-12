import { OneResult } from '../Result';
import type { Value } from './Value';

export interface TreeColumn {
  name: string;
  aggregation: Value | undefined;
}
export class Tree implements Value {
  root: Value;
  originalCardinality: number;
  children: Tree[];
  columns: TreeColumn[];

  constructor(
    root: Value,
    children: Tree[],
    columns: TreeColumn[],
    originalCardinality = 1
  ) {
    this.root = root;
    this.children = children;
    this.columns = columns;
    this.originalCardinality = originalCardinality;
  }
  async getData(): Promise<OneResult> {
    throw new Error('Method not implemented.');
  }

  static empty(root: Value) {
    return new Tree(root, [], []);
  }

  static from(
    root: Value,
    children: Tree[],
    columns: TreeColumn[],
    originalCardinality: number
  ) {
    return new Tree(root, children, columns, originalCardinality);
  }
}
