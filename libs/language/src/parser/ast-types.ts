import Fraction from '@decipad/fraction';
import { Time } from '..';

export type Path = Array<number>;
export interface Point {
  path: Path;
  offset: number;
}

export type ParseErrors = ParseError[] | undefined;
export interface ParseError {
  anchor: Point;
  focus: Point;
}

export interface BaseNode {
  parseErrors?: ParseErrors;
}

export interface Pos {
  line: number;
  column: number;
  char: number;
}

export interface Noop {
  type: 'noop';
  args: [];
  start?: Pos;
  end?: Pos;
}

export interface Def extends BaseNode {
  type: 'def';
  args: [varName: string];
  start?: Pos;
  end?: Pos;
}

/** The table part of a table column definition */
export interface TablePartialDef extends BaseNode {
  type: 'tablepartialdef';
  args: [tableName: string];
  start?: Pos;
  end?: Pos;
}

export interface CatDef extends BaseNode {
  type: 'catdef';
  args: [varName: string];
  start?: Pos;
  end?: Pos;
}

export interface Ref extends BaseNode {
  type: 'ref';
  args: [varName: string];
  start?: Pos;
  end?: Pos;
}

export interface ExternalRef extends BaseNode {
  type: 'externalref';
  args: [randomId: string];
  start?: Pos;
  end?: Pos;
}

export interface FuncRef extends BaseNode {
  type: 'funcref';
  args: [functionName: string];
  start?: Pos;
  end?: Pos;
}

export interface FuncDef extends BaseNode {
  type: 'funcdef';
  args: [functionName: string];
  start?: Pos;
  end?: Pos;
}

export interface ColDef extends BaseNode {
  type: 'coldef';
  args: [colName: string];
  start?: Pos;
  end?: Pos;
}

export type Identifier =
  | Ref
  | FuncRef
  | ExternalRef
  | GenericIdentifier
  | Def
  | TablePartialDef
  | CatDef
  | FuncDef
  | ColDef;

// Literal number, char, string etc

type LitArgs = ['number', Fraction] | ['boolean', boolean] | ['string', string];

export interface Literal extends BaseNode {
  type: 'literal';
  args: LitArgs;
  start?: Pos;
  end?: Pos;
}

export interface Range extends BaseNode {
  type: 'range';
  args: [start: Expression, end: Expression];
  start?: Pos;
  end?: Pos;
}

type SequenceArgs =
  | [start: Expression, end: Expression, by: Expression]
  | [start: Expression, end: Expression];

export interface Sequence extends BaseNode {
  type: 'sequence';
  args: SequenceArgs;
  start?: Pos;
  end?: Pos;
}

export interface TZInfo {
  hours: number;
  minutes: number;
}

export interface Date extends BaseNode {
  type: 'date';
  args: (Time.Unit | bigint | TZInfo)[];
  start?: Pos;
  end?: Pos;
}

// Directives

export interface Directive extends BaseNode {
  type: 'directive';
  args: [string, ...Node[]];
  start?: Pos;
  end?: Pos;
}

// Columns, tables
export interface ColumnItems extends BaseNode {
  type: 'column-items';
  parseErrors?: ParseErrors;
  args: Expression[];
  start?: Pos;
  end?: Pos;
}

export interface Column extends BaseNode {
  type: 'column';
  args: [items: ColumnItems, indexName?: GenericIdentifier];
  start?: Pos;
  end?: Pos;
}

export interface TableColumn extends BaseNode {
  type: 'table-column';
  args: [name: ColDef, column: Expression];
  start?: Pos;
  end?: Pos;
}

export interface TableSpread extends BaseNode {
  type: 'table-spread';
  args: [spreadTableRef: Ref];
  start?: Pos;
  end?: Pos;
}

export interface Table extends BaseNode {
  type: 'table';
  args: (TableColumn | TableSpread)[];
  start?: Pos;
  end?: Pos;
}

export interface PropertyAccess extends BaseNode {
  type: 'property-access';
  args: [Expression, string];
  start?: Pos;
  end?: Pos;
}

export interface TableColumnAssign extends BaseNode {
  type: 'table-column-assign';
  args: [tableName: TablePartialDef, columnName: ColDef, value: Expression];
  start?: Pos;
  end?: Pos;
}

// Matrix stuff

export interface MatrixAssign extends BaseNode {
  type: 'matrix-assign';
  args: [def: Def, where: MatrixMatchers, assignee: Expression];
  start?: Pos;
  end?: Pos;
}

export interface MatrixRef extends BaseNode {
  type: 'matrix-ref';
  args: [ref: Ref, where: MatrixMatchers];
  start?: Pos;
  end?: Pos;
}

export interface MatrixMatchers extends BaseNode {
  type: 'matrix-matchers';
  args: Expression[];
  start?: Pos;
  end?: Pos;
}

// Sets

export interface Categories extends BaseNode {
  type: 'categories';
  args: [setName: CatDef, setContents: Expression];
  start?: Pos;
  end?: Pos;
}

// Generic stuff

export interface GenericIdentifier extends BaseNode {
  type: 'generic-identifier';
  args: [name: string];
  start?: Pos;
  end?: Pos;
}

export interface GenericList extends BaseNode {
  type: 'generic-list';
  args: Node[];
  start?: Pos;
  end?: Pos;
}

// Imported data

export interface FetchData extends BaseNode {
  type: 'fetch-data';
  args: [string, string?];
  start?: Pos;
  end?: Pos;
}

// Function calls and operators

export interface ArgList extends BaseNode {
  type: 'argument-list';
  args: Expression[];
  start?: Pos;
  end?: Pos;
}

export interface FunctionCall extends BaseNode {
  type: 'function-call';
  args: [FuncRef, ArgList];
  start?: Pos;
  end?: Pos;
}

// Definitions

export interface Assign extends BaseNode {
  type: 'assign';
  args: [def: Def, assignee: Expression];
  start?: Pos;
  end?: Pos;
}

export interface FunctionArgumentNames extends BaseNode {
  type: 'argument-names';
  args: Def[];
  start?: Pos;
  end?: Pos;
}

export interface FunctionDefinition extends BaseNode {
  type: 'function-definition';
  args: [name: FuncDef, arguments: FunctionArgumentNames, body: Block];
  start?: Pos;
  end?: Pos;
}

// Groupings

export interface Block {
  type: 'block';
  id: string;
  args: Statement[];
  start?: Pos;
  end?: Pos;
}

export type Expression =
  | Noop
  | FunctionCall
  | Ref
  | ExternalRef
  | PropertyAccess
  | Literal
  | Column
  | Range
  | Sequence
  | Date
  | Table
  | FetchData
  | Directive
  | MatrixRef;

export type Statement =
  | FunctionDefinition
  | Assign
  | TableColumnAssign
  | MatrixAssign
  | Categories
  | Expression;

type Lists =
  | FunctionArgumentNames
  | ArgList
  | ColumnItems
  | GenericList
  | MatrixMatchers;

export type Node =
  | Block
  | Statement
  | Identifier
  | Lists
  | TableColumn
  | TableSpread;

export interface TypeToNode {
  noop: Noop;
  directive: Directive;
  def: Def;
  tablepartialdef: TablePartialDef;
  catdef: CatDef;
  ref: Ref;
  externalref: ExternalRef;
  'generic-identifier': GenericIdentifier;
  funcref: FuncRef;
  funcdef: FuncDef;
  coldef: ColDef;
  literal: Literal;
  'argument-list': ArgList;
  'function-call': FunctionCall;
  range: Range;
  sequence: Sequence;
  date: Date;
  'column-items': ColumnItems;
  column: Column;
  'generic-list': GenericList;
  'table-column': TableColumn;
  'table-spread': TableSpread;
  table: Table;
  'property-access': PropertyAccess;
  'table-column-assign': TableColumnAssign;
  'matrix-ref': MatrixRef;
  'matrix-assign': MatrixAssign;
  'matrix-matchers': MatrixMatchers;
  categories: Categories;
  assign: Assign;
  'argument-names': FunctionArgumentNames;
  'function-definition': FunctionDefinition;
  block: Block;
  'fetch-data': FetchData;
}
