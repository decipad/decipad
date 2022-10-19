import { noop } from '@decipad/utils';
import { createContext, useContext, useEffect } from 'react';

export const OverrideWritableContext = createContext({
  overrideWritable: false,
  setOverrideWritable: (_newOverride: boolean) => {},
});

export const CreatingAccountContext = createContext({
  creatingAccount: false,
  setCreatingAccount: (_newCreating: boolean) => {},
});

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
