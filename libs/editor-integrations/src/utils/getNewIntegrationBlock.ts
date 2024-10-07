import type {
  ImportElementSource,
  IntegrationTypes,
} from '@decipad/editor-types';
import { ELEMENT_INTEGRATION } from '@decipad/editor-types';
import { assertInstanceOf } from '@decipad/utils';
import { Runner } from '../runners/runner';
import { CodeRunner, CSVRunner, GSheetRunner, NotionRunner } from '../runners';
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
    hiddenColumns: runner.hiddenColumns ?? [],
    isFirstRowHeader:
      'isFirstHeaderRow' in runner.options.importer &&
      typeof runner.options.importer.isFirstHeaderRow === 'boolean'
        ? runner.options.importer.isFirstHeaderRow ?? false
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
      const options = runner.assertedOptions();

      defaultBlock.integrationType = {
        type: 'codeconnection',
        code: options.runner.code,
      };

      return defaultBlock;
    }
    case 'mysql': {
      assertInstanceOf(runner, SQLRunner);
      const options = runner.assertedOptions();

      defaultBlock.integrationType = {
        type: 'mysql',

        url: options.runner.url,
        query: options.runner.query,
      };

      return defaultBlock;
    }

    case 'notion': {
      assertInstanceOf(runner, NotionRunner);
      const options = runner.assertedOptions();

      defaultBlock.integrationType = {
        type: 'notion',
        notionUrl: options.runner.notionUrl,
      };

      return defaultBlock;
    }

    case 'gsheets': {
      assertInstanceOf(runner, GSheetRunner);
      const options = runner.assertedOptions();

      defaultBlock.integrationType = {
        type: 'gsheets',
        spreadsheetUrl: options.runner.spreadsheetUrl,
        // runner.getProxy() != null
        //  ? `${runner.getProxy()!}?url=${runner.getUrl()}`
        //  : runner.getUrl(),
      };

      return defaultBlock;
    }

    case 'csv': {
      assertInstanceOf(runner, CSVRunner);

      const options = runner.assertedOptions();

      defaultBlock.typeMappings = runner.types;
      defaultBlock.integrationType = {
        type: 'csv',
        csvUrl: options.runner.csvUrl,
      };

      return defaultBlock;
    }

    default: {
      throw new Error('Integration type not supported yet');
    }
  }
}
