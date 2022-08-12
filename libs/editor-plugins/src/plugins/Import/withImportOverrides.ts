import { WithOverride } from '@udecode/plate';
import { isImportUrl } from '@decipad/import';
import type { UserInteractions } from '@decipad/react-contexts';

export const withImportOverrides =
  (interactions: UserInteractions): WithOverride =>
  (editor) => {
    const { insertData } = editor;

    // eslint-disable-next-line no-param-reassign
    editor.insertData = (data) => {
      const text = data.getData('text/plain');
      const source = isImportUrl(text);
      if (source) {
        // eslint-disable-next-line no-param-reassign
        interactions.pastedLink = {
          url: text,
          source,
        };
      }
      insertData(data);
    };

    return editor;
  };
