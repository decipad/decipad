import type { Computer } from '@decipad/computer-interfaces';
import type { SubscriptionLike } from 'rxjs';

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

export type ListenerMethodParams<TMethodName extends ListenerMethodName> =
  Parameters<Computer[TMethodName]['get']>;

export type TSubscriptionParams<
  TMethodName extends ListenerMethodName = ListenerMethodName
> = { type: TMethodName; params: ListenerMethodParams<TMethodName> };

export type TMethodSubject<TMethodName extends ListenerMethodName> = ReturnType<
  Computer[TMethodName]['get']
>;

export type TListener<
  TMethodName extends ListenerMethodName,
  TSubj extends TMethodSubject<TMethodName>
> = (notification: TSubj) => unknown;

export interface SubscriptionCentral {
  subscribe<
    TMethodName extends ListenerMethodName,
    TArgs extends ListenerMethodParams<TMethodName>,
    TSubj extends TMethodSubject<TMethodName>
  >(
    subjectName: string,
    defaultValue: TSubj,
    args: TArgs,
    listener: TListener<TMethodName, TSubj>,
    getArgsKey: (_args: TArgs) => string
  ): Promise<SubscriptionLike>;
}

export type RemoteComputerClient = Computer & {
  terminate(): void;
};
