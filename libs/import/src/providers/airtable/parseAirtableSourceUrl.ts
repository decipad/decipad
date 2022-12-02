import { SourceUrlParseResponse } from '../../types';
import { getAirtableDataFromURL } from './getAirtableDataFromURL';

const getUserUrl = (appId: string, tableId: string): string =>
  `https://airtable.com/${encodeURIComponent(appId)}/${encodeURIComponent(
    tableId
  )}`;

export const parseAirtableSourceUrl = (url: string): SourceUrlParseResponse => {
  const { appId, tableId } = getAirtableDataFromURL(new URL(url));
  const userUrl = getUserUrl(appId, tableId);
  return { isRange: false, userUrl };
};
