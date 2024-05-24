import type {
  ImportElementSource,
  IntegrationTypes,
} from '@decipad/editor-types';
import { ELEMENT_INTEGRATION } from '@decipad/editor-types';
import {
  useConnectionStore,
  useGSheetConnectionStore,
  useSQLConnectionStore,
} from '@decipad/react-contexts';
import { getDefined } from '@decipad/utils';
import { nanoid } from 'nanoid';
import { CodeRunner, GenericContainerRunner, URLRunner } from '../runners';
import { assertInstanceOf } from './assertInstanceOf';

export function getNotionDbLink(url: string): string | undefined {
  const parsedUrl = url.match(/notion.so\/.*\?v=/);
  if (parsedUrl == null || parsedUrl.length !== 1) {
    return undefined;
  }

  return parsedUrl[0].slice(
    'notion.so/'.length,
    parsedUrl[0].length - '?v='.length
  );
}

export function getNotionDataLink(notionDatabaseId: string): string {
  return `${window.location.origin}/api/externaldatasources/notion/${notionDatabaseId}/data`;
}

function getDefaultBlock(
  runner: GenericContainerRunner
): IntegrationTypes.IntegrationBlock {
  const store = useConnectionStore.getState();

  return {
    id: nanoid(),
    type: ELEMENT_INTEGRATION,
    children: [{ text: store.varName }],
    typeMappings: runner.getTypes(),
    latestResult: store.rawResult!,
    timeOfLastRun: store.timeOfLastRun,
    columnsToHide: store.columnsToHide,
    integrationType: {} as any, // we can do this because we are about to override this.
  };
}

/**
 * Helper function to return the correct new integration,
 * with the correct state.
 *
 * Zustand stores can be accessed outside react so this makes the whole process
 * much nicer.
 */
export function getNewIntegration(
  type: ImportElementSource,
  runner: GenericContainerRunner
): IntegrationTypes.IntegrationBlock {
  const defaultBlock = getDefaultBlock(runner);

  switch (type) {
    case 'codeconnection': {
      assertInstanceOf(runner, CodeRunner);

      defaultBlock.integrationType = {
        type: 'codeconnection',
        code: runner.code,
      };

      return defaultBlock;
    }
    case 'mysql': {
      const sqlStore = useSQLConnectionStore.getState();

      defaultBlock.integrationType = {
        type: 'mysql',
        query: sqlStore.Query,
        externalDataUrl: getDefined(sqlStore.ExternalDataId),
        externalDataName: getDefined(sqlStore.ExternalDataName),
      };

      return defaultBlock;
    }

    case 'notion': {
      // const notionStore = useNotionConnectionStore.getState();
      //
      // defaultBlock.integrationType = {
      //   type: 'notion',
      //   notionUrl: notionStore.NotionDatabaseUrl!,
      //   externalDataId: notionStore.ExternalDataId!,
      //   externalDataName: notionStore.ExternalDataName!,
      //   databaseName: notionStore.DatabaseName!,
      // };
      throw new Error('NEEDS RE-IMPLEMENTATION');

      return defaultBlock;
    }

    case 'gsheets': {
      const gsheetStore = useGSheetConnectionStore.getState();

      defaultBlock.integrationType = {
        type: 'gsheets',
        externalDataId: gsheetStore.ExternalDataId!,
        externalDataName: gsheetStore.ExternalDataName!,
        spreadsheetUrl: gsheetStore.SpreadsheetURL!,
        selectedSubsheet: gsheetStore.SelectedSubsheet,
      };

      return defaultBlock;
    }

    case 'csv': {
      if (!(runner instanceof URLRunner)) {
        throw new Error('Need URLRunner');
      }

      defaultBlock.typeMappings = runner.getTypes();
      defaultBlock.integrationType = {
        type: 'csv',
        csvUrl: runner.getUrl(),
      };

      return defaultBlock;
    }

    default: {
      throw new Error('Integration type not supported yet');
    }
  }
}
