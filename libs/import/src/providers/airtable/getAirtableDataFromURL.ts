export interface AirtableRequestData {
  appId: string;
  tableId: string;
  viewId: string;
}

export const getAirtableDataFromURL = (url: URL): AirtableRequestData => {
  const match = url.pathname.match(/^\/(app[^/]+)\/(tbl[^/]+)\/(viw[^/]+)/);
  if (!match) {
    throw new Error(`Could not extract airtable app or table from ${url}`);
  }

  const [, appId, tableId, viewId] = match;
  return { appId, tableId, viewId };
};
