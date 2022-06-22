import { createContext, useContext, useEffect } from 'react';

export const EditorReadOnlyContext = createContext<{
  readOnly: boolean;
  lockWriting: () => () => void;
}>({
  readOnly: false,
  lockWriting: () => {
    throw new Error('No way to lock writing provided.');
  },
});
export const useIsEditorReadOnly = (): boolean =>
  useContext(EditorReadOnlyContext).readOnly;

export const useLockEditorWriting = () => {
  const { lockWriting } = useContext(EditorReadOnlyContext);
  useEffect(lockWriting, [lockWriting]);
};
