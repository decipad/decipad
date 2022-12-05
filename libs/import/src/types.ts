import { Result, Computer } from '@decipad/computer';
import {
  ImportElementSource,
  ColIndex,
  TableCellType,
} from '@decipad/editor-types';

export interface Provider {
  name: ImportElementSource;
  matchUrl: (url: URL) => boolean;
  import: (url: URL) => Promise<Result.Result>;
}

export interface SheetMeta {
  spreadsheetId: string;
  properties: {
    sheetId: number;
    title: string;
  };
  sheets: SheetMeta[];
}

export type ErrorWithCode = Error & {
  code: number;
};

export type SpreadsheetValue = string | boolean | number;

export type SpreadsheetRow = SpreadsheetValue[];

export type SpreadsheetColumn = SpreadsheetValue[];

export interface Sheet {
  values: SpreadsheetColumn[];
}

export interface ImportResultMeta {
  title?: string;
  sourceUrl?: URL;
  importedAt?: Date;
  sheetId?: string | number;
  gid?: number | string;
  sourceMeta?: SheetMeta;
}

export interface ImportResult {
  meta?: ImportResultMeta;
  result: Result.Result;
}

export interface SourceUrlParseResponse {
  subsheetName?: string;
  isRange?: boolean;
  range?: string[];
  userUrl: string;
}

export interface ImportOptions {
  identifyIslands?: boolean;
  useFirstRowAsHeader?: boolean;
  columnTypeCoercions?: Record<ColIndex, TableCellType>;
  doNotTryExpressionNumbersParse?: boolean;
  maxCellCount?: number;
}

export interface Key {
  source: ImportElementSource;
  token: string;
  expiresAt: Date;
}

export interface KeyProvider {
  getKey: (source: ImportElementSource) => Promise<Key | undefined>;
}

export type Import = (
  computer: Computer,
  keyProvider: KeyProvider,
  url: URL,
  options: ImportOptions
) => Promise<ImportResult[]>;

export interface ImportProvider {
  name: string;
  matchUrl: (url: URL) => boolean;
  import: Import;
  parseSourceUrl?: (url: string) => SourceUrlParseResponse;
}
