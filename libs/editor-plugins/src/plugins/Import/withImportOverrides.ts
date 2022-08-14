import { WithOverride } from '@udecode/plate';
import { isImportUrl } from '@decipad/import';
import type { UserInteraction } from '@decipad/react-contexts';
import { Subject } from 'rxjs';

export const withImportOverrides =
  (interactions?: Subject<UserInteraction | null>): WithOverride =>
  (editor) => {
    const { insertData } = editor;

    // eslint-disable-next-line no-param-reassign
    editor.insertData = (data) => {
      const text = data.getData('text/plain');
      const source = isImportUrl(text);
      if (source) {
        interactions?.next({
          type: 'pasted-link',
          url: text,
          source,
        });
      }
      insertData(data);
    };

    return editor;
  };
