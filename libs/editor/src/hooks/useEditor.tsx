import React, { useState, useEffect, useCallback } from 'react';
import { useRuntimeEditor } from './useRuntimeEditor';
import { Node, createEditor, Editor } from 'slate';
import { pipe } from '@udecode/slate-plugins';

export const useEditor = ({ workspaceId, padId, withPlugins }) => {
  const [loading, setLoading] = useState(true);
  const [editor, setEditor] = useState(null);
  const [value, setValue] = useState<Node[]>(null);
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
        editor.children = value;
        setLoading(false)
        setEditor(editor);
        setValue(value);
      }
    }
  }, [padEditor, padId]);

  const onChange = useCallback(
    (newValue: Node[]) => {
      const ops = editor.operations;
      if (ops && ops.length) {
        padEditor.sendSlateOperations(ops);
      }
      setValue(value)
    }, [editor, padEditor])

  return { loading, editor, value, onChange }
}