import { createContext } from 'react';
import { SubEditorEventHandler } from './types';

export const SubEditorContext = createContext<SubEditorEventHandler>((ev) => {
  alert('Hey this bubbled up to the editor level!\n\nevent type: ' + ev.type);
});
