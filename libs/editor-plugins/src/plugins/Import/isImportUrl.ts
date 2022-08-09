import { ImportElementSource } from '@decipad/editor-types';

type Matcher = (url: string) => boolean;

const matchers: Record<ImportElementSource, Matcher> = {
  gsheets: (url) => new URL(url).hostname === 'docs.google.com',
};

export const isImportUrl = (text: string): undefined | ImportElementSource => {
  const matcherEntries = Object.entries(matchers);
  const index = matcherEntries.findIndex(([, match]) => {
    try {
      return match(text);
    } catch (err) {
      return false;
    }
  });
  if (index >= 0) {
    return matcherEntries[index][0] as ImportElementSource;
  }
  return undefined;
};
