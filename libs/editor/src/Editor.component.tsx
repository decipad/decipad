import { MyEditor } from '@decipad/editor-types';
import { ReactNode } from 'react';
import { BehaviorSubject } from 'rxjs';

export interface EditorProps {
  notebookId: string;
  loaded: boolean;
  isSavedRemotely: BehaviorSubject<boolean>;
  readOnly: boolean;
  editor: MyEditor;
  children?: ReactNode;
}

/**
 * TODO: remove Plate.id after plate patch
 */
export const Editor = (props: EditorProps) => {
  return <>Heydude</>;
};
