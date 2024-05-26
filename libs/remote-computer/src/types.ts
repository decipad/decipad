import type { Computer } from '@decipad/computer-interfaces';

export type ListenerMethodName =
  | 'blocksInUse$'
  | 'explainDimensions$'
  | 'getAllColumns$'
  | 'getBlockIdAndColumnId$'
  | 'getColumnNameDefinedInBlock$'
  | 'getBlockIdResult$'
  | 'getSymbolOrTableDotColumn$'
  | 'getParseableTypeInBlock$'
  | 'getSymbolDefinedInBlock$'
  | 'getSetOfNamesDefined$'
  | 'getVarResult$'
  | 'getVarBlockId$'
  | 'getNamesDefined$'
  | 'results$';

export interface SubscribeOptions<
  TMethodName extends ListenerMethodName = ListenerMethodName
> {
  type: TMethodName;
  options: Parameters<Computer[TMethodName]['observe']>[0];
}
