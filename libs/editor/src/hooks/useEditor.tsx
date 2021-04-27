import { pipe } from '@udecode/slate-plugins';
import { useCallback, useEffect, useState } from 'react';
import { createEditor, Editor } from 'slate';
import { HistoryEditor } from 'slate-history';
import { useRuntimeEditor } from './useRuntimeEditor';

export const useEditor = ({ workspaceId, padId, withPlugins, setValue }) => {
  const [loading, setLoading] = useState(true);
  const [editor, setEditor] = useState(null);
  const { padEditor, onChangeResult } = useRuntimeEditor({
    workspaceId,
    padId,
  });

  useEffect(() => {
    (async () => {
      if (padEditor) {
        if (padEditor.padId !== padId) {
          padEditor.stop();
          setEditor(null);
          return;
        }
        const isRemote = padEditor.isOnlyRemote();
        const value = isRemote
          ? await padEditor.getValueEventually()
          : padEditor.getValue();
        if (value) {
          const editor: Editor = pipe(createEditor(), ...withPlugins);

          const sub = padEditor.slateOps().subscribe((ops) => {
            Editor.withoutNormalizing(editor, () => {
              if (HistoryEditor.isHistoryEditor(editor)) {
                HistoryEditor.withoutSaving(editor, () => {
                  for (const op of ops) {
                    editor.apply(op);
                  }
                });
              } else {
                for (const op of ops) {
                  editor.apply(op);
                }
              }
            });
          });

          setValue(value);
          setLoading(false);
          setEditor(editor);

          return () => sub.unsubscribe();
        }
      }
    })();
  }, [padEditor, padId, setValue, withPlugins]);

  const onChange = useCallback(
    (editor: Editor) => {
      console.log(editor.children);
      const ops = editor.operations;
      if (ops && ops.length) {
        for (const op of ops) {
          console.log(op);
        }
        padEditor.sendSlateOperations(ops);

        Promise.resolve().then(() => {
          console.log(editor.children);
        });
      }

      onChangeResult(editor);
    },
    [padEditor, onChangeResult]
  );

  return { loading, editor, onChange };
};
