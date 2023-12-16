import { useEffect } from 'react';
import { useMyPlateSelectors } from '@decipad/editor-types';

export const CodeVariableDefinitionEffects = ({
  onEditorChange,
}: {
  onEditorChange: () => void;
}) => {
  const versionEditor = useMyPlateSelectors().versionEditor();

  useEffect(() => {
    onEditorChange();
  }, [versionEditor, onEditorChange]);

  return null;
};
