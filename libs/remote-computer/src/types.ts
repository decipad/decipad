import type { Computer } from '@decipad/computer-interfaces';
import type { SubscriptionLike } from 'rxjs';
import type { TBaseNotificationParams } from '@decipad/remote-computer-worker/client';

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
  options: [TMethodName, Parameters<Computer[TMethodName]['observe']>[0]];
}

export interface SubscriptionCentral {
  subscribe<TArgs extends Array<unknown>, TSubject extends object>(
    subjectName: string,
    args: TArgs,
    listener: (data: TBaseNotificationParams<TSubject>) => unknown,
    getArgsKey: (_args: TArgs) => string
  ): Promise<SubscriptionLike>;
}

export type RemoteComputerClient = Computer & {
  terminate(): void;
};
