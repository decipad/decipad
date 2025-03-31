import type {
  ImportElementSource,
  IntegrationTypes,
} from '@decipad/editor-types';
import { Dataset, TExecution } from '@decipad/interfaces';
import { SetIntegrationState } from '@decipad/notebook-state';
import {
  CodeRunner,
  CSVRunner,
  GSheetRunner,
  NotionRunner,
  SQLRunner,
} from '@decipad/notebook-tabs';

type CommonConnectionsProps = {
  onRun: () => void;
  onSave: () => void;
  info: Array<TExecution>;
};

type RunnerConnectionProps<T extends SetIntegrationState['integration']> = {
  type: T;
  externalDataId: T extends 'gsheets' | 'notion' ? string : undefined;
  runner: T extends 'mysql'
    ? SQLRunner
    : T extends 'csv'
    ? CSVRunner
    : T extends 'gsheets'
    ? GSheetRunner
    : T extends 'notion'
    ? NotionRunner
    : T extends 'codeconnection'
    ? CodeRunner
    : never;
};

export type ConnectionProps<T extends SetIntegrationState['integration']> =
  CommonConnectionsProps & RunnerConnectionProps<T>;

export type IntegrationProps =
  | {
      type: 'create';
      workspaceId: string;
      integrationBlock?: undefined;
    }
  | {
      type: 'edit';
      integrationBlock: IntegrationTypes.IntegrationBlock;
      connectionType: ImportElementSource;
      workspaceId: string;
    };

export type ConcreteIntegrationProps = IntegrationProps & {
  onReset: () => void;

  connectionType: ImportElementSource;
  existingDataset: Dataset | undefined;
};
