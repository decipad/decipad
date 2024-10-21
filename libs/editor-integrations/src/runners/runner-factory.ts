import type { IntegrationTypes } from '@decipad/editor-types';
import type { Computer } from '@decipad/computer-interfaces';
import { Runner } from './runner';
import { CSVRunner } from './csv';
import { IntegrationBlock } from 'libs/editor-types/src/integrations';
import { CodeRunner } from './code';
import { SQLRunner } from './mysql';
import { NotionRunner } from './notion';
import { GSheetRunner } from './gsheet';

export type RunnerFactoryParams = {
  notebookId: string;
  computer: Computer;

  id: string;

  types: IntegrationTypes.IntegrationBlock['typeMappings'];
  integration: Partial<IntegrationTypes.IntegrationBlock> | undefined;
  integrationType:
    | IntegrationTypes.IntegrationBlock['integrationType']['type']
    | undefined;
};

function getRunner(options: RunnerFactoryParams): Runner {
  const integrationType = options.integration
    ? options.integration?.integrationType
    : ({ type: options.integrationType } as Partial<
        IntegrationBlock['integrationType']
      >);
  debugger;
  switch (integrationType?.type) {
    case 'csv':
      const csvRunner = new CSVRunner(options.id, {
        padId: options.notebookId,
        importer: {
          isFirstHeaderRow: options.integration?.isFirstRowHeader ?? true,
        },
        runner: { csvUrl: integrationType.csvUrl },
        types: options.types,
      });
      return csvRunner;
    case 'notion':
      return new NotionRunner(options.id, {
        runner: { notionUrl: integrationType.notionUrl },
        importer: {},
        types: options.types,
        padId: options.notebookId,
      });
    case 'gsheets':
      return new GSheetRunner(options.id, {
        runner: { spreadsheetUrl: integrationType.spreadsheetUrl },
        importer: {
          isFirstHeaderRow: options.integration?.isFirstRowHeader ?? true,
        },
        types: options.types,
        padId: options.notebookId,
      });
    case 'mysql':
      return new SQLRunner(options.id, {
        runner: { url: integrationType.url, query: integrationType.query },
        importer: {},
        types: options.types,
        padId: options.notebookId,
      });
    case 'codeconnection':
      return new CodeRunner(options.id, {
        padId: options.notebookId,
        importer: {
          isFirstHeaderRow: options.integration?.isFirstRowHeader ?? false,
        },
        runner: { code: integrationType.code },
        types: options.types,
      });
    default:
      throw new Error('NOT IMPLEMENTED');
  }
}

export { getRunner as useRunner };
