import type { IntegrationTypes } from '@decipad/editor-types';
import type { Computer } from '@decipad/computer-interfaces';
import { useMemo } from 'react';
import { useNotebookRoute } from '@decipad/routing';
import { useComputer, useLiveConnectionWorker } from '@decipad/editor-hooks';
import { LiveConnectionWorker } from '@decipad/live-connect';
import { Runner } from './runner';
import { CSVRunner } from './csv';
import { IntegrationBlock } from 'libs/editor-types/src/integrations';

export type RunnerFactoryParams = {
  notebookId: string;
  computer: Computer;

  name: string;
  id: string;

  types: IntegrationTypes.IntegrationBlock['typeMappings'];
} & (
    {
      integration: IntegrationTypes.IntegrationBlock;
      integrationType: undefined,
    } |
    {
      integration: undefined,
      integrationType: IntegrationTypes.IntegrationBlock["integrationType"]["type"];
    }
  );

function getRunner(options: RunnerFactoryParams): Runner<any, any> {
  const integrationType =
    (options.integration) ? options.integration?.integrationType : ({ type: options.integrationType } as Partial<IntegrationBlock["integrationType"]>);
  switch (integrationType.type) {
    case 'csv':
      const csvRunner = new CSVRunner(
        options.id,
        {
          name: options.name,
          padId: options.notebookId,
          importer: {
            isFirstHeaderRow: options.integration?.isFirstRowHeader ?? true,
          },
          runner: { csvUrl: integrationType.csvUrl },
          types: options.types,
        }
      );
      return csvRunner;
    case 'notion':
    //return new LegacyRunner(
    //  options.name,
    //  options.id,
    //  options.worker,
    //  options.integration.notionUrl,
    //  options.types,
    //  'notion',
    //  options.notebookId
    //);
    case 'gsheets':
    //const url = new URL(options.integration.spreadsheetUrl);
    //
    //const spreadsheetUrl = url.searchParams.get('url');
    //if (spreadsheetUrl == null) {
    //  // Imported directly from GSheet URL.
    //  runner.setUrl(url.toString());
    //
    //  return runner;
    //}
    //
    //const urlWithHash = new URL(url.searchParams.get('url')!);
    //urlWithHash.hash = url.hash;
    //
    //// data?url=googlehseeturl
    //runner.setUrl(urlWithHash.toString());
    //runner.setProxy(url.origin + url.pathname);
    //
    //return runner;
    case 'mysql':
    //const sqlRunner = new LegacyRunner(
    //  options.name,
    //  options.id,
    //  options.worker,
    //  options.integration.url,
    //  options.types,
    //  'mysql',
    //  options.notebookId
    //);
    //sqlRunner.setQuery(options.integration.query);
    //
    //return sqlRunner;
    case 'codeconnection':
    //return new CodeRunner(
    //  options.notebookId,
    //  options.computer,
    //  options.name,
    //  options.id,
    //  options.integration.code,
    //  options.types
    //);
    default:
      throw new Error('NOT IMPLEMENTED');
  }
}

export { getRunner as useRunner };
