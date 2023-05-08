import {
  ImportElementSource,
  LiveConnectionElement,
  LiveDataSetElement,
  LiveQueryElement,
  ELEMENT_LIVE_CONNECTION,
} from '@decipad/editor-types';

const databaseSources = new Set<ImportElementSource | undefined>([
  'sqlite',
  'postgresql',
  'mysql',
  'oracledb',
  'cockroachdb',
  'redshift',
  'mariadb',
]);

export const isDatabaseConnection = (
  element: LiveConnectionElement | LiveQueryElement | LiveDataSetElement
): boolean =>
  [ELEMENT_LIVE_CONNECTION].includes(element.type) &&
  databaseSources.has(element.source as ImportElementSource);
