import { noop } from '@decipad/utils';
import { createContext, useContext, useEffect } from 'react';

export const EditorReadOnlyContext = createContext<{
  readOnly: boolean;
  lockWriting: () => () => void;
  xrayMode?: boolean;
  toggleXrayMode?: (arg0: boolean) => void;
}>({
  readOnly: false,
  lockWriting: () => noop,
  xrayMode: false,
  toggleXrayMode: () => {},
});
export const useIsEditorReadOnly = (): boolean =>
  useContext(EditorReadOnlyContext).readOnly;

export const useEditorXrayMode = (): [boolean, (arg0: boolean) => void] => {
  const context = useContext(EditorReadOnlyContext);
  if (context.xrayMode === undefined || context.toggleXrayMode === undefined) {
    return [false, () => {}];
  }
  return [context.xrayMode, context.toggleXrayMode];
};

export const useLockEditorWriting = () => {
  const { lockWriting } = useContext(EditorReadOnlyContext);
  useEffect(lockWriting, [lockWriting]);
};
