import React, { useState, useEffect, useCallback } from 'react';
import { useRuntimeEditor } from './useRuntimeEditor';
import { Node, createEditor, Editor } from 'slate';
import { pipe } from '@udecode/slate-plugins';

export const useEditor = ({ workspaceId, padId, withPlugins, setValue }) => {
  const [loading, setLoading] = useState(true);
  const [editor, setEditor] = useState(null);
  const { padEditor, onChangeResult } = useRuntimeEditor({ workspaceId, padId });

  useEffect(() => {
    if (padEditor) {
      if (padEditor.padId !== padId) {
        padEditor.stop();
        setEditor(null);
        return
      }
      const value = padEditor.getValue();
      if (value) {
        const editor: Editor = pipe(createEditor(), ...withPlugins);
        setValue(value);
        setLoading(false)
        setEditor(editor);
      }
    }
  }, [padEditor, padId, setValue]);

  const onChange = useCallback(
    (newValue: Node[]) => {
      const ops = editor.operations;
      if (ops && ops.length) {
        padEditor.sendSlateOperations(ops);
      }
    }, [editor, padEditor])

  return { loading, editor, onChange }
}