import { ImportElementSource } from '@decipad/editor-types';

type Matcher = (url: string) => boolean;

const matchers: Record<ImportElementSource, Matcher> = {
  gsheets: (url) => new URL(url).hostname === 'docs.google.com',
};

export const isImportDataUrl = (
  text: string
): undefined | ImportElementSource => {
  const matcherEntries = Object.entries(matchers);
  const index = matcherEntries.findIndex(([, match]) => match(text));
  if (index >= 0) {
    return matcherEntries[index][0] as ImportElementSource;
  }
  return undefined;
};
