import React, { PropsWithChildren, useCallback, useState } from 'react';
import {
  EditingBubble,
  EditorBubblesContext,
  useResult,
} from '@decipad/react-contexts';
import { organisms } from '@decipad/ui';
import { BubbleFormula } from '@decipad/editor-types';

type BubbleEditorProps = PropsWithChildren<{}>;

export const BubbleEditor: React.FC<BubbleEditorProps> = ({ children }) => {
  const [editing, setEditingPlain] = useState<EditingBubble>();

  const blockId = editing?.blockId || '';

  const result = useResult(blockId);
  const codeResult = result?.results?.[0];

  const setEditing = useCallback(
    (value: EditingBubble) => {
      setEditingPlain(undefined);
      setTimeout(() => setEditingPlain(value), 0);
    },
    [setEditingPlain]
  );

  const updateFormula = useCallback(
    <T extends keyof BubbleFormula>(key: T) =>
      (value: BubbleFormula[T]) => {
        if (!editing) return;

        const formula = {
          ...editing.formula,
          [key]: value,
        };
        editing.updateValue(formula);
        setEditingPlain((old) => (!old ? old : { ...old, formula }));
      },
    [editing, setEditingPlain]
  );

  return (
    <EditorBubblesContext.Provider value={{ editing, setEditing, codeResult }}>
      {children}

      {editing && (
        <organisms.BubbleEditor
          defaultName={editing.formula.name}
          defaultExpr={editing.formula.expression}
          onChangeName={updateFormula('name')}
          onChangeExpr={updateFormula('expression')}
          onClose={() => setEditingPlain(undefined)}
        />
      )}
    </EditorBubblesContext.Provider>
  );
};
