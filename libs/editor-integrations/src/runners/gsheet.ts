import { IntegrationTypes } from '@decipad/editor-types';
import { Options, Runner } from './runner';
import { assert } from '@decipad/utils';
import { getNotebookStore } from '@decipad/notebook-state';
import { stringify } from 'querystring';
import { thirdParty } from '@decipad/client-config';
import { getExternalDataUrl } from '../utils';
import { importFromUnknownJson } from '@decipad/import';
import { pushResultToComputer } from '@decipad/computer-utils';

type T = 'gSheets';
type O = Omit<IntegrationTypes.GoogleSheetIntegration, 'type'>;

export class GSheetRunner extends Runner<T, O> {
  public type = 'gSheets' as const;

  public externalDataId: string | undefined = undefined;

  public assertedOptions(): Pick<Options<T, O>, 'runner' | 'importer'> {
    assert(this.options.runner.spreadsheetUrl != null);

    return this.options as Pick<Options<T, O>, 'runner' | 'importer'>;
  }

  protected fetchData(): Promise<Uint8Array> {
    throw new Error('Method not implemented.');
  }

  private getDataURL(
    sheetId: string,
    gid: number,
    sheetMeta: SheetMeta
  ): string {
    const { googleSheets } = thirdParty();
    const queryString = stringify({
      majorDimension: 'COLUMNS',
      valueRenderOption: 'UNFORMATTED_VALUE',
      dateTimeRenderOption: 'FORMATTED_STRING',
      key: googleSheets.apiKey,
    });

    const subSheet =
      sheetMeta.sheets.find((sheet) => sheet.properties.sheetId === gid) ??
      sheetMeta.sheets[gid];

    const subSheetName =
      (subSheet?.properties.title &&
        encodeURIComponent(subSheet.properties.title)) ??
      gid;

    const dataUrl = `https://content-sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${subSheetName}?${queryString}`;

    if (this.externalDataId == null) {
      return dataUrl;
    }

    return getExternalDataUrl(this.externalDataId, { url: dataUrl });
  }

  private async fetchSheetMetaData(): Promise<SheetMeta> {
    const options = this.assertedOptions();

    const { sheetId } = getSheetRequestDataFromUrl(
      new URL(options.runner.spreadsheetUrl)
    );

    const { googleSheets } = thirdParty();
    const queryString = stringify({
      key: googleSheets.apiKey,
    });

    const metadataUrl = new URL(
      `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}?${queryString}`
    );

    return fetch(metadataUrl).then((res) => res.json());
  }

  override async import(): Promise<string | undefined | Error> {
    assert(this.name != null);
    const options = this.assertedOptions();
    const computer = getNotebookStore(this.padId).getState().computer!;

    const { sheetId, gid } = getSheetRequestDataFromUrl(
      new URL(options.runner.spreadsheetUrl)
    );

    const meta = await this.fetchSheetMetaData();
    const dataUrl = this.getDataURL(sheetId, gid, meta);

    const sheetsJson: Sheet = await fetch(dataUrl).then((res) => res.json());

    const importedResult = await importFromUnknownJson(
      computer,
      sheetsJson.values,
      {
        useFirstRowAsHeader: options.importer.isFirstHeaderRow,
      }
    );

    await pushResultToComputer(computer, this.id, this.name, importedResult);
    return this.id;
  }
}

type SpreadsheetValue = string | boolean | number;
type SpreadsheetColumn = SpreadsheetValue[];

interface Sheet {
  values: SpreadsheetColumn[];
}

type SheetRequestData = {
  sheetId: string;
  gid: number;
};

type SheetMeta = {
  spreadsheetId: string;
  properties: {
    sheetId: number;
    title: string;
  };
  sheets: SheetMeta[];
};

const getSheetRequestDataFromApiUrl = (sheetUrl: URL): SheetRequestData => {
  const match = sheetUrl.pathname.match(
    /^\/v4\/spreadsheets\/([^/]+)\/values\/([^/]+)/
  );

  if (!match) {
    throw new Error(`Could not extract request data from ${sheetUrl}`);
  }

  const [, sheetId, gid] = match;
  return { sheetId, gid: Number(gid) };
};

const getSheetRequestDataFromUserUrl = (sheetUrl: URL): SheetRequestData => {
  let match = sheetUrl.pathname.match(/^\/spreadsheets\/d\/([^/]+)\/edit/);
  if (!match) {
    match = sheetUrl.pathname.match(
      /^\/spreadsheets\/u\/[^/]+\/d\/([^/]+)\/edit/
    );
  }
  if (!match) {
    throw new Error(`Could not extract sheet id from ${sheetUrl}`);
  }
  const [, sheetId] = match;
  if (!sheetId) {
    throw new Error(`Could not extract sheet id from ${sheetUrl}`);
  }

  const hashMatch = sheetUrl.hash.match(/gid=([0-9]+)/);
  const gid = Number((hashMatch && hashMatch[1]) ?? 0);

  return { sheetId, gid };
};

const getSheetRequestDataFromUrl = (sheetUrl: URL): SheetRequestData => {
  if (sheetUrl.hostname === 'content-sheets.googleapis.com') {
    return getSheetRequestDataFromApiUrl(sheetUrl);
  }
  return getSheetRequestDataFromUserUrl(sheetUrl);
};
