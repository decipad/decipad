import type {
  BaseElement,
  PlainText,
  SimpleTableCellType,
  ELEMENT_INTEGRATION,
} from '.';

interface BlockIntegration {
  latestResult: string;
  timeOfLastRun: string | null;
}

export interface CodeBlockIntegration extends BlockIntegration {
  type: 'codeconnection';
  code: string;
}

export interface SQLBlockIntegration extends BlockIntegration {
  type: 'mysql';
  query: string;
  externalDataUrl: string;
  externalDataName: string;
}

export interface NotionBlockIntegration extends BlockIntegration {
  type: 'notion';
  notionUrl: string;

  //
  // if defined, then we have a private notion database.
  //
  privateNotionOptions?: {
    externalDataId: string;
    externalDataName: string;
    databaseName: string;
  };
}

type IntegrationTypes =
  | CodeBlockIntegration
  | SQLBlockIntegration
  | NotionBlockIntegration;

export interface IntegrationBlock extends BaseElement {
  type: typeof ELEMENT_INTEGRATION;
  children: [PlainText];

  // Keeps the users desired result mappings.
  typeMappings: Array<SimpleTableCellType | undefined>;

  integrationType: IntegrationTypes;
}

export type ConcreteIntegrationBlock<T extends IntegrationTypes['type']> = {
  id: string;
  varName: string;
  typeMappings: IntegrationBlock['typeMappings'];
  blockOptions: Extract<IntegrationTypes, { type: T }>;
};
