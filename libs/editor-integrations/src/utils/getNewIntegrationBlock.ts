import {
  ELEMENT_INTEGRATION,
  ImportElementSource,
  IntegrationTypes,
} from '@decipad/editor-types';
import {
  useCodeConnectionStore,
  useConnectionStore,
  useNotionConnectionStore,
  useSQLConnectionStore,
} from '@decipad/react-contexts';
import { getDefined } from '@decipad/utils';
import { nanoid } from 'nanoid';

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

/**
 * Helper function to return the correct new integration,
 * with the correct state.
 *
 * Zustand stores can be accessed outside react so this makes the whole process
 * much nicer.
 */
export function getNewIntegration(
  type: ImportElementSource,
  varName: string
): IntegrationTypes.IntegrationBlock {
  switch (type) {
    case 'codeconnection': {
      const codeStore = useCodeConnectionStore.getState();
      const store = useConnectionStore.getState();

      return {
        id: nanoid(),
        type: ELEMENT_INTEGRATION,
        children: [{ text: varName }],
        typeMappings: store.resultTypeMapping,
        integrationType: {
          type: 'codeconnection',
          code: codeStore.code,
          latestResult: codeStore.latestResult,
          timeOfLastRun: codeStore.timeOfLastRun,
        },
      };
    }
    case 'mysql': {
      const sqlStore = useSQLConnectionStore.getState();
      const store = useConnectionStore.getState();

      return {
        id: nanoid(),
        type: ELEMENT_INTEGRATION,
        children: [{ text: varName }],
        typeMappings: store.resultTypeMapping,
        integrationType: {
          type: 'mysql',
          query: sqlStore.Query,
          latestResult: sqlStore.latestResult,
          timeOfLastRun: null,
          externalDataUrl: getDefined(sqlStore.ExternalDataId),
          externalDataName: getDefined(sqlStore.ExternalDataName),
        },
      };
    }

    case 'notion': {
      const notionStore = useNotionConnectionStore.getState();
      const store = useConnectionStore.getState();

      const url =
        notionStore.mode === 'public'
          ? `${window.location.origin}/api/externaldatasources/${getDefined(
              getNotionDbLink(notionStore.NotionDatabaseUrl!)
            )}/notion`
          : getDefined(notionStore.NotionDatabaseUrl);

      const notionIntegration: IntegrationTypes.IntegrationBlock = {
        id: nanoid(),
        type: ELEMENT_INTEGRATION,
        children: [{ text: varName }],
        typeMappings: store.resultTypeMapping,
        integrationType: {
          type: 'notion',
          latestResult: notionStore.latestResult,
          timeOfLastRun: null,
          notionUrl: url,
          privateNotionOptions:
            notionStore.mode !== 'private'
              ? undefined
              : {
                  externalDataId: notionStore.ExternalDataId!,
                  externalDataName: notionStore.ExternalDataName!,
                  databaseName: notionStore.DatabaseName!,
                },
        },
      };

      return notionIntegration;
    }

    default: {
      throw new Error('Integration type not supported yet');
    }
  }
}
