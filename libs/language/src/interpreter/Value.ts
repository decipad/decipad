/* eslint-disable no-underscore-dangle */
import Fraction from '@decipad/fraction';
import { AST, Time, Interpreter, Type } from '..';
import { pairwise, getDefined } from '../utils';
import {
  addTimeQuantity,
  cleanDate,
  getSpecificity,
  sortTimeUnits,
} from '../date';
import { RuntimeError } from './RuntimeError';
import { evaluate } from './evaluate';
import { Realm } from './Realm';
import { OneResult, ResultScalar } from './interpreter-types';
import { compare } from './compare-values';
import { Unknown } from './Unknown';

export interface Value {
  getData(): Interpreter.OneResult;
}

export const UnknownValue: Value = {
  getData() {
    return Unknown;
  },
};

export type NonColumn =
  | typeof UnknownValue
  | FractionValue
  | StringValue
  | BooleanValue
  | Range
  | Date
  | TimeQuantity;
export type AnyValue = NonColumn | Column;

export class Scalar {
  static fromValue(
    value: number | bigint | Fraction | boolean | string | symbol
  ): NonColumn {
    if (value instanceof Fraction) {
      return FractionValue.fromValue(value);
    }
    const t = typeof value;
    if (t === 'number' || t === 'bigint') {
      return FractionValue.fromValue(value as number | bigint);
    }
    if (t === 'boolean') {
      return BooleanValue.fromValue(value as boolean);
    }
    return StringValue.fromValue(value as string);
  }
}

export class FractionValue implements Value {
  readonly value: Fraction;

  constructor(varValue: number | bigint | Fraction) {
    const t = typeof varValue;
    if (t === 'number' || t === 'bigint') {
      if (Number.isNaN(varValue)) {
        throw new TypeError('not a number');
      }
      this.value = new Fraction(varValue as number | bigint);
    } else {
      this.value = varValue as Fraction;
    }
  }

  getData() {
    return this.value;
  }

  static fromValue(value: number | bigint | Fraction): FractionValue {
    return new FractionValue(value);
  }
}

export class StringValue implements Value {
  value: string;
  constructor(value: string) {
    this.value = value;
  }

  static fromValue(value: string): StringValue {
    return new StringValue(value);
  }

  getData() {
    return this.value;
  }
}

export class BooleanValue implements Value {
  value: boolean;
  constructor(value: boolean) {
    this.value = value;
  }

  static fromValue(value: boolean): BooleanValue {
    return new BooleanValue(value);
  }

  getData() {
    return this.value;
  }
}

export class Date implements Value {
  specificity: Time.Specificity = 'time';
  moment: bigint;

  constructor(date: bigint | number, specificity: Time.Specificity) {
    this.moment = cleanDate(date, specificity);
    this.specificity = specificity;
  }

  static fromDateAndSpecificity(date: bigint, specificity: Time.Specificity) {
    return new Date(date, specificity);
  }

  getData() {
    return this.moment;
  }

  /**
   * Dates such as month, day and year, have a start and end. getData() gets us the first millisecond of that range. getEnd gets us the last.
   */
  getEnd() {
    if (this.specificity === 'time') {
      return this.moment;
    } else {
      return (
        addTimeQuantity(
          this.moment,
          new TimeQuantity({ [this.specificity]: 1 })
        ) - 1n
      );
    }
  }
}

export class TimeQuantity implements Value {
  timeUnits = new Map<Time.Unit, bigint>();
  timeUnitsDiff = new Map<Time.Unit, bigint>();

  constructor(
    timeUnits: TimeQuantity['timeUnits'] | Partial<Record<Time.Unit, bigint>>,
    timeUnitsDiff?:
      | TimeQuantity['timeUnits']
      | Partial<Record<Time.Unit, bigint>>
  ) {
    {
      const entries =
        timeUnits instanceof Map
          ? timeUnits.entries()
          : (Object.entries(timeUnits) as Iterable<[Time.Unit, bigint]>);

      const unsorted = new Map(entries);
      for (const unit of sortTimeUnits(unsorted.keys())) {
        this.timeUnits.set(unit, getDefined(unsorted.get(unit)));
      }
    }

    if (timeUnitsDiff) {
      const entries =
        timeUnitsDiff instanceof Map
          ? timeUnitsDiff.entries()
          : (Object.entries(timeUnitsDiff) as Iterable<[Time.Unit, bigint]>);

      const unsorted = new Map(entries);
      for (const unit of sortTimeUnits(unsorted.keys())) {
        this.timeUnitsDiff.set(unit, getDefined(unsorted.get(unit)));
      }
    }
  }

  static fromASTArgs(args: AST.TimeQuantity['args']): TimeQuantity {
    return new TimeQuantity(new Map(pairwise<Time.Unit, bigint>(args)));
  }

  getData() {
    return Array.from(this.timeUnits.entries());
  }
}

export class Range implements Value {
  start: Value;
  end: Value;

  constructor({ start, end }: Pick<Range, 'start' | 'end'>) {
    this.start = start;
    this.end = end;
  }

  static fromBounds(start: Value, end: Value): Range {
    if (start instanceof Date && end instanceof Date) {
      return Range.fromBounds(
        Scalar.fromValue(start.moment),
        Scalar.fromValue(end.getEnd())
      );
    } else if (start instanceof FractionValue && end instanceof FractionValue) {
      return new Range({ start, end });
    } else {
      throw new Error(
        `panic: bad Range.fromBounds arguments ${start.constructor.name} and ${end.constructor.name}`
      );
    }
  }

  getData() {
    return [this.start.getData(), this.end.getData()];
  }
}

export type SliceRange = [start: number, end: number];
export type SlicesMap = SliceRange[];

export class Column implements Value {
  readonly _values: Value[];
  valueNames: string[] | null = null;

  constructor(values: Column['values']) {
    this._values = values;
  }

  static fromValues(values: Value[]): Column {
    return new Column(values);
  }

  static fromNamedValues(values: Value[], names: string[] | null): Column {
    const column = Column.fromValues(values);
    column.valueNames = names;
    return column;
  }

  static fromSequence(startV: Value, endV: Value, byV: Value): Column {
    const [start, end, by] = [startV, endV, byV].map(
      (val) => val.getData() as Fraction
    );

    const array = [];

    for (let i = start; i.compare(end) <= 0; i = i.add(by)) {
      array.push(Scalar.fromValue(i));
    }

    return Column.fromValues(array);
  }

  static fromDateSequence(startD: Date, endD: Date, by: Time.Unit): Column {
    const start = startD.getData();
    const end = endD.getEnd();
    const spec = getSpecificity(by);

    const array = [];

    for (
      let cur = start;
      cur <= end;
      cur = addTimeQuantity(cur, new TimeQuantity({ [by]: 1 }))
    ) {
      array.push(Date.fromDateAndSpecificity(cur, spec));
    }

    return Column.fromValues(array);
  }

  get values() {
    return this._values;
  }

  get rowCount() {
    return this.values.length;
  }

  atIndex(i: number) {
    return getDefined(this.values[i], `index ${i} out of bounds`);
  }

  getData(): Interpreter.OneResult[] {
    return this.values.map((v) => v.getData());
  }

  filter(fn: (value: Value, index?: number) => boolean): Column {
    const names = this.valueNames;
    const newNames: string[] = [];
    const newValues = this.values.filter((value, index) => {
      const accept = fn(value, index);
      if (accept && names) {
        newNames.push(names[index]);
      }
      return accept;
    });
    return Column.fromNamedValues(newValues, names ? newNames : null);
  }

  filterMap(fn: (value: Value, index?: number) => boolean): boolean[] {
    return this.values.map(fn);
  }

  sortMap(): number[] {
    const unsortedIndexes = Array.from({ length: this.rowCount }, (_, i) => i);
    return unsortedIndexes.sort((aIndex, bIndex) => {
      return compare(this.values[aIndex], this.values[bIndex]);
    });
  }

  sort(): Column {
    return MappedColumn.fromColumnAndMap(this, this.sortMap());
  }

  unique(): Column {
    const sorted = this.sort();
    const slices = sorted.contiguousSlices().map(([index]) => index);
    return sorted.applyMap(slices);
  }

  reverseMap() {
    const length = this.rowCount;
    return Array.from({ length: this.values.length }, (_, i) => length - i - 1);
  }

  reverse(): Column {
    return MappedColumn.fromColumnAndMap(this, this.reverseMap());
  }

  reverseEach(): Column {
    return Column.fromNamedValues(
      this.values.map((value) =>
        value instanceof Column ? value.reverse() : value
      ),
      this.valueNames
    );
  }

  slice(begin: number, end: number): ColumnSlice {
    return ColumnSlice.fromColumnAndRange(this, begin, end);
  }

  sliceEach(begin: number, end: number): Column {
    return Column.fromNamedValues(
      this.values.map((value) =>
        value instanceof Column ? value.slice(begin, end) : value
      ),
      this.valueNames
    );
  }

  applyMap(map: number[]): Column {
    return MappedColumn.fromColumnAndMap(this, map);
  }

  applyMapToEach(map: number[]): Column {
    return Column.fromNamedValues(
      this.values.map((value) =>
        value instanceof Column ? value.applyMap(map) : value
      ),
      this.valueNames
    );
  }

  applyFilterMap(map: boolean[]): Column {
    return FilteredColumn.fromColumnAndMap(this, map);
  }

  applyFilterMapToEach(map: boolean[]): Column {
    return Column.fromNamedValues(
      this.values.map((value) =>
        value instanceof Column ? value.applyFilterMap(map) : value
      ),
      this.valueNames
    );
  }

  contiguousSlices(): SlicesMap {
    const slices: SlicesMap = [];
    let lastValue: undefined | Value;
    let nextSliceBeginsAt = 0;
    this.values.forEach((currentValue, index) => {
      if (lastValue && compare(lastValue, currentValue) !== 0) {
        // at the beginning of a new slice
        slices.push([nextSliceBeginsAt, index - 1]);
        nextSliceBeginsAt = index;
      }
      lastValue = currentValue;
    });

    if (nextSliceBeginsAt <= this.values.length - 1) {
      slices.push([nextSliceBeginsAt, this.values.length - 1]);
    }

    return slices;
  }
}

export class ColumnSlice extends Column {
  begin: number;
  end: number;

  constructor(values: Column['values'], begin: number, end: number) {
    super(values);
    this.begin = begin;
    this.end = end;
  }

  static fromColumnAndRange(column: Column, begin: number, end: number) {
    const newColumn = new ColumnSlice(column.values, begin, end);
    newColumn.valueNames = column.valueNames;
    return newColumn;
  }

  get values(): Value[] {
    return this._values.slice(this.begin, this.end + 1);
  }
}

export class MappedColumn extends Column {
  private map: number[];

  constructor(values: Column['values'], map: number[]) {
    super(values);
    this.map = map;
  }

  get values(): Value[] {
    return this.map.map((index) => this._values[index]);
  }

  static fromColumnAndMap(column: Column, map: number[]): MappedColumn {
    const newColumn = new MappedColumn(column.values, map);
    newColumn.valueNames = column.valueNames;
    return newColumn;
  }
}

const resultToLiteralArg = (result: ResultScalar): AST.LitArgs => {
  if (typeof result === 'boolean') {
    return ['boolean', result];
  }
  if (typeof result === 'string') {
    return ['string', result];
  }
  if (result instanceof Fraction) {
    return ['number', result, null];
  }
  throw new RuntimeError(
    `cannot convert ${result.toString()} result to function argument`
  );
};

const getFunctionCallArgumentFromResult = (
  result: OneResult
): AST.Literal | AST.Column => {
  if (Array.isArray(result)) {
    return {
      type: 'column',
      args: [
        {
          type: 'column-items',
          args: result.map(getFunctionCallArgumentFromResult),
        },
      ],
    };
  }

  return {
    type: 'literal',
    args: resultToLiteralArg(result),
  };
};

const syntheticASTCall = (
  funcName: string,
  callArguments: (AST.Literal | AST.Column)[]
): AST.FunctionCall => {
  return {
    type: 'function-call',
    args: [
      {
        type: 'funcref',
        args: [funcName],
      },
      {
        type: 'argument-list',
        args: callArguments,
      },
    ],
  };
};

export class FunctionValue implements Value {
  private readonly def: AST.FunctionDefinition;
  private readonly realm: Realm;

  constructor(def: AST.FunctionDefinition, realm: Realm) {
    this.def = def;
    this.realm = realm;
  }
  getData(): Interpreter.OneResult {
    throw new Error('Method not implemented.');
  }

  static fromASTAndRealm(
    node: AST.FunctionDefinition,
    realm: Realm
  ): FunctionValue {
    return new FunctionValue(node, realm);
  }

  get fn() {
    return (
      argTypes: Type[],
      returnType: Type,
      ...args: OneResult[]
    ): Value => {
      const funcName = this.def.args[0].args[0];
      const callArguments = args.map(getFunctionCallArgumentFromResult);
      const node = syntheticASTCall(funcName, callArguments);
      // register synthetic AST node on *copy* of realm
      const { realm } = this; // TODO: copy the realm? This is a synthetic call...
      realm.inferContext.nodeTypes.set(node, returnType);
      callArguments.forEach((callArgument, index) => {
        console.log(
          'realm.inferContext.nodeTypes seting',
          callArgument,
          argTypes[index]
        );
        realm.inferContext.nodeTypes.set(callArgument, argTypes[index]);
      });

      // produce(this.realm, (realm) => {
      //   realm.inferContext.nodeTypes.set(node, returnType);
      // });
      console.log('funcname:', funcName);
      console.log('callArguments:', callArguments);

      return evaluate(realm, node);
    };
  }
}

export class FilteredColumn extends Column {
  private map: boolean[];

  constructor(values: Column['values'], map: boolean[]) {
    super(values);
    this.map = map;
  }

  get values(): Value[] {
    const { map } = this;
    let cursor = -1;
    return Array.from({ length: this.map.filter(Boolean).length }, () => {
      cursor += 1;
      while (!map[cursor]) {
        cursor += 1;
      }
      return this._values[cursor];
    });
  }

  static fromColumnAndMap(column: Column, map: boolean[]): FilteredColumn {
    const newColumn = new FilteredColumn(column.values, map);
    newColumn.valueNames = column.valueNames;
    return newColumn;
  }
}

type FromJSOneArg = Interpreter.OneResult | number;
type FromJSArg = FromJSOneArg | FromJSOneArg[];

export const fromJS = (thing: FromJSArg): AnyValue => {
  // TODO this doesn't distinguish Range/Date from Column, and it can't possibly do it!
  if (thing == null) {
    throw new TypeError('result cannot be null');
  }
  if (typeof thing === 'function') {
    throw new TypeError('value cannot be function');
  }
  if (!Array.isArray(thing)) {
    return Scalar.fromValue(thing);
  } else {
    return Column.fromValues(thing.map((t) => fromJS(t)));
  }
};
