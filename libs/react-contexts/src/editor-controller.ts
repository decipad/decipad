import { MinimalRootEditorWithEventsAndTabsAndUndoAndTitleEditorAndScenarios } from '@decipad/editor-types';
import { createContext } from 'react';

export const ControllerProvider = createContext<
  | MinimalRootEditorWithEventsAndTabsAndUndoAndTitleEditorAndScenarios
  | undefined
>(undefined);
