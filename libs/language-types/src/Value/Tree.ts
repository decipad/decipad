import { OneResult } from '../Result';
import type { Value } from './Value';

export class Tree implements Value {
  root: Value;
  children: Tree[];
  columnNames: string[];

  constructor(root: Value, columnNames: string[], children: Tree[]) {
    this.root = root;
    this.columnNames = columnNames;
    this.children = children;
  }
  async getData(): Promise<OneResult> {
    throw new Error('Method not implemented.');
  }

  static empty(root: Value) {
    return new Tree(root, [], []);
  }

  static from(root: Value, columnNames: string[], children: Tree[]) {
    return new Tree(root, columnNames, children);
  }
}
