import { Computer, Result } from '@decipad/computer';
import { inferTable } from '@decipad/parse';
import { ImportResult, Sheet, SheetMeta } from '../../types';
import { ImportOptions } from '../../import';
import { getSheetMeta } from './getSheetMeta';
import { getSheetRequestDataFromUrl } from './getSheetRequestDataFromUrl';
import { getDataUrlFromSheetMeta } from './getDataUrlFromSheetUrl';
import { trimSheet } from '../../utils/trimSheet';
import { findAllIslands } from '../../utils/sheetIslands';

const errorResult = (err: string): ImportResult => {
  return {
    result: {
      type: {
        kind: 'type-error',
        errorCause: {
          errType: 'free-form',
          message: err,
        },
      },
      value: Result.UnknownValue.getData(),
    },
  };
};

const handleGsheetsResponse = async (
  computer: Computer,
  resp: Response,
  options: ImportOptions
): Promise<Result.Result<'table'>> => {
  const body = (await resp.json()) as unknown as Sheet;
  return inferTable(computer, trimSheet(body), {
    ...options,
    doNotTryExpressionNumbersParse: true,
  });
};

const loadSheet =
  (computer: Computer, rootMeta: SheetMeta, options: ImportOptions) =>
  async (sheet: SheetMeta) => {
    const url = getDataUrlFromSheetMeta(
      rootMeta.properties.sheetId.toString(),
      sheet.properties.sheetId,
      sheet
    );
    return handleGsheetsResponse(computer, await fetch(url), options);
  };

const loadAllSubsheets = async (
  computer: Computer,
  importURL: URL,
  options: ImportOptions
): Promise<ImportResult[]> => {
  const { sheetId } = getSheetRequestDataFromUrl(importURL);
  const meta = await getSheetMeta(sheetId);
  const loader = loadSheet(computer, meta, options);
  const results: ImportResult[] = [];
  for (const subsheet of meta.sheets) {
    try {
      // eslint-disable-next-line no-await-in-loop
      const result = await loader(subsheet);
      const subMeta = {
        title: subsheet.properties.title,
        importedAt: new Date(),
      };
      results.push({
        meta: subMeta,
        result: result as Result.Result,
      });
    } catch (err) {
      results.push(errorResult((err as Error).message));
    }
  }
  return results;
};

const importGsheetIslands = async (
  computer: Computer,
  importURL: URL,
  options: ImportOptions
): Promise<ImportResult[]> => {
  return (await loadAllSubsheets(computer, importURL, options)).flatMap(
    findAllIslands
  );
};

export const importGsheet = async (
  computer: Computer,
  importURL: URL,
  options: ImportOptions
): Promise<ImportResult[]> => {
  if (options.identifyIslands) {
    return importGsheetIslands(computer, importURL, options);
  }
  const { sheetId, gid } = getSheetRequestDataFromUrl(importURL);
  const meta = await getSheetMeta(sheetId);
  const url = await getDataUrlFromSheetMeta(sheetId, gid, meta);
  let resp: Response | undefined;
  try {
    resp = await fetch(url);
  } catch (err) {
    return [errorResult((err as Error).message)];
  }
  if (!resp.ok) {
    return [errorResult(resp.statusText)];
  }
  const result = (await handleGsheetsResponse(
    computer,
    resp,
    options
  )) as Result.Result;

  return [
    {
      meta: {
        title: meta.properties.title,
        importedAt: new Date(),
      },
      result,
    },
  ];
};
