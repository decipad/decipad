import { PlatePlugin } from '@udecode/plate';
import { Subject } from 'rxjs';
import { getCursorPos } from './getCursorPos';

type CursorsSubject = Subject<string | null>;

export interface CursorsPluginProps {
  cursors: CursorsSubject;
}

export const createCursorsPlugin = ({
  cursors,
}: CursorsPluginProps): PlatePlugin => ({
  key: 'UPDATE_CURSORS_PLUGIN',
  handlers: {
    onChange: (editor) => () => {
      cursors.next(getCursorPos(editor));
    },
  },
});
