import { Context } from './context';
import { TabularData } from '../data/TabularData';
import { Type } from '../type';

export async function inferData(data: TabularData, ctx: Context): Promise<Type> {
  ctx.inTable = true;
  const tableType = await ctx.stack.withPush(() => {
    const columnDefs: Type[] = [];
    const columnNames = data.columnNames;

    return Type.buildTuple(columnDefs, columnNames);
  });
  ctx.inTable = false;

  return tableType;
}