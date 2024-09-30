import type { IntegrationTypes } from '@decipad/editor-types';
import type { Computer } from '@decipad/computer-interfaces';
import { Runner } from './runner';
import { CSVRunner } from './csv';
import { IntegrationBlock } from 'libs/editor-types/src/integrations';
import { CodeRunner } from './code';
import { useState } from 'react';
import { SQLRunner } from './mysql';

export type RunnerFactoryParams = {
  notebookId: string;
  computer: Computer;

  name: string;
  id: string;

  types: IntegrationTypes.IntegrationBlock['typeMappings'];
} & (
    | {
      integration: IntegrationTypes.IntegrationBlock;
      integrationType: undefined;
    }
    | {
      integration: undefined;
      integrationType: IntegrationTypes.IntegrationBlock['integrationType']['type'];
    }
  );

function getRunner(options: RunnerFactoryParams): Runner<any, any> {
  const integrationType = options.integration
    ? options.integration?.integrationType
    : ({ type: options.integrationType } as Partial<
      IntegrationBlock['integrationType']
    >);
  switch (integrationType.type) {
    case 'csv':
      const csvRunner = new CSVRunner(options.id, {
        name: options.name,
        padId: options.notebookId,
        importer: {
          isFirstHeaderRow: options.integration?.isFirstRowHeader ?? true,
        },
        runner: { csvUrl: integrationType.csvUrl },
        types: options.types,
      });
      return csvRunner;
    case 'notion':
    // return new LegacyRunner(
    //  options.name,
    //  options.id,
    //  options.worker,
    //  options.integration.notionUrl,
    //  options.types,
    //  'notion',
    //  options.notebookId
    // );
    case 'gsheets':
      // const url = new URL(options.integration.spreadsheetUrl);
      //
      // const spreadsheetUrl = url.searchParams.get('url');
      // if (spreadsheetUrl == null) {
      //  // Imported directly from GSheet URL.
      //  runner.setUrl(url.toString());
      //
      //  return runner;
      // }
      //
      // const urlWithHash = new URL(url.searchParams.get('url')!);
      // urlWithHash.hash = url.hash;
      //
      /// / data?url=googlehseeturl
      // runner.setUrl(urlWithHash.toString());
      // runner.setProxy(url.origin + url.pathname);
      //
      // return runner;
      throw new Error('FIXME: impl');
    case 'mysql':
      return new SQLRunner(
        options.id,
        {
          name: options.name,
          runner: { url: integrationType.url, query: integrationType.query },
          importer: { isFirstHeaderRow: options.integration?.isFirstRowHeader ?? true },
          types: options.types,
          padId: options.notebookId,
        }
      );
    case 'codeconnection':
      return new CodeRunner(options.id, {
        padId: options.notebookId,
        name: options.name,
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

export const useRunner = (opts: RunnerFactoryParams) => {
  return useState(getRunner(opts))[0];
}
