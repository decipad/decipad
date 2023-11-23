import { noop } from '@decipad/utils';
import { createContext, useContext, useEffect } from 'react';
import { create } from 'zustand';

export const EditorReadOnlyContext = createContext<{
  readOnly: boolean;
  lockWriting: () => () => void;
}>({
  readOnly: false,
  lockWriting: () => noop,
});
export const useIsEditorReadOnly = (): boolean =>
  useContext(EditorReadOnlyContext).readOnly;

export const useLockEditorWriting = () => {
  const { lockWriting } = useContext(EditorReadOnlyContext);
  useEffect(lockWriting, [lockWriting]);
};

export const EditorIdContext = createContext<string>('');

export const useNotebookId = (): string => useContext(EditorIdContext);

interface OverrideReadOnly {
  readOnly: boolean;
  toggleReadOnly: () => void;
}

export const useOverrideReadOnly = create<OverrideReadOnly>((set) => ({
  readOnly: false,
  toggleReadOnly() {
    console.log('grrrrrr');
    set(({ readOnly }) => ({ readOnly: !readOnly }));
  },
}));
