import {
  BaseElement,
  ELEMENT_INTEGRATION,
  PlainText,
  SimpleTableCellType,
} from '.';

export interface CodeBlockIntegration {
  type: 'codeconnection';
  code: string;
  latestResult: string;
  timeOfLastRun: string | null;
}

export interface SQLBlockIntegration {
  type: 'mysql';
  query: string;
  latestResult: string;
  timeOfLastRun: string | null;
}

type IntegrationTypes = CodeBlockIntegration | SQLBlockIntegration;

export interface IntegrationBlock extends BaseElement {
  type: typeof ELEMENT_INTEGRATION;
  children: [PlainText];

  // Keeps the users desired result mappings.
  typeMappings: Array<SimpleTableCellType | undefined>;

  integrationType: IntegrationTypes;
}
