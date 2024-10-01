import type {
  ImportElementSource,
  IntegrationTypes,
} from '@decipad/editor-types';
import { ELEMENT_INTEGRATION } from '@decipad/editor-types';
import { assertInstanceOf } from '@decipad/utils';
import { Runner } from '../runners/runner';
import { CodeRunner, CSVRunner, NotionRunner } from '../runners';
import { SQLRunner } from '../runners/mysql';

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
  runner: Runner,
  varName: string
): IntegrationTypes.IntegrationBlock {
  return {
    id: runner.id,
    type: ELEMENT_INTEGRATION,
    children: [{ text: varName }],
    typeMappings: runner.types,
    timeOfLastRun: null,
    columnsToHide: [],
    isFirstRowHeader:
      'isFirstRowHeader' in runner.options.importer
        ? (runner.options.importer.isFirstRowHeader as boolean) ?? false
        : false,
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
  varName: string,
  runner: Runner
): IntegrationTypes.IntegrationBlock {
  const defaultBlock = getDefaultBlock(runner, varName);

  switch (type) {
    case 'codeconnection': {
      assertInstanceOf(runner, CodeRunner);
      runner.assertOptions(runner.options);

      defaultBlock.integrationType = {
        type: 'codeconnection',
        code: runner.options.runner.code!,
      };

      return defaultBlock;
    }
    case 'mysql': {
      assertInstanceOf(runner, SQLRunner);
      runner.assertOptions(runner.options);

      defaultBlock.integrationType = {
        type: 'mysql',

        url: runner.options.runner.url,
        query: runner.options.runner.query,
      };

      return defaultBlock;
    }

    case 'notion': {
      assertInstanceOf(runner, NotionRunner);
      runner.assertOptions(runner.options);

      defaultBlock.integrationType = {
        type: 'notion',
        // TODO: no types?
        notionUrl: runner.options.runner.notionUrl,
      };

      return defaultBlock;
    }

    case 'gsheets': {
      // assertInstanceOf(runner, LegacyRunner);

      defaultBlock.integrationType = {
        type: 'gsheets',
        spreadsheetUrl: 'FIXME',
        // runner.getProxy() != null
        //  ? `${runner.getProxy()!}?url=${runner.getUrl()}`
        //  : runner.getUrl(),
      };

      return defaultBlock;
    }

    case 'csv': {
      assertInstanceOf(runner, CSVRunner);
      runner.assertOptions(runner.options);

      defaultBlock.typeMappings = runner.types;
      defaultBlock.integrationType = {
        type: 'csv',
        csvUrl: runner.options.runner.csvUrl,
      };

      return defaultBlock;
    }

    default: {
      throw new Error('Integration type not supported yet');
    }
  }
}
