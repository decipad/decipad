import { IntegrationTypes } from '@decipad/editor-types';
import { Options, Runner } from './runner';
import { assert, assertInstanceOf } from '@decipad/utils';
import { getNotebookStore } from '@decipad/notebook-state';
import { stringify } from 'querystring';
import { thirdParty } from '@decipad/client-config';
import {
  Sheet,
  SheetMeta,
  getExternalDataUrl,
  getSheetRequestDataFromUrl,
} from '../utils';
import { pushResultToComputer } from '@decipad/computer-utils';
import { inferTable } from '@decipad/parse';
import { Result } from '@decipad/language-interfaces';

type T = 'gSheets';
type O = Omit<IntegrationTypes.GoogleSheetIntegration, 'type'>;

export class GSheetRunner extends Runner<T, O> {
  public type = 'gSheets' as const;

  public externalDataId: string | undefined = undefined;
  public resourceName: { sheet: string; subsheet: string } | undefined =
    undefined;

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

    try {
      const meta = await this.fetchSheetMetaData();
      const dataUrl = this.getDataURL(sheetId, gid, meta);

      const sheetsJson: Sheet = await fetch(dataUrl).then((res) => res.json());

      const importedResult = await inferTable(computer, sheetsJson, {
        useFirstRowAsHeader: options.importer.isFirstHeaderRow,
        doNotTryExpressionNumbersParse: true,
      });

      await pushResultToComputer(
        computer,
        this.id,
        this.name,
        importedResult as Result.Result
      );
      return this.id;
    } catch (e: unknown) {
      assertInstanceOf(e, Error);
      return e;
    }
  }
}
