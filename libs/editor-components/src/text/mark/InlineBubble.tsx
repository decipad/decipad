import { useCallback, useEffect } from 'react';
import { css } from '@emotion/react';
import {
  BubbleElement,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import { useElementMutatorCallback } from '@decipad/editor-utils';
import {
  useEditorBubblesContext,
  useIsEditorReadOnly,
  useResult,
} from '@decipad/react-contexts';
import { atoms } from '@decipad/ui';
import { getDefined } from '@decipad/utils';

export const InlineBubble: PlateComponent = ({
  attributes,
  children,
  ...rest
}) => {
  const element = getDefined(rest?.element as BubbleElement);

  const blockId = element.id;
  const result = useResult(blockId);

  const readOnly = useIsEditorReadOnly();
  const codeResult = result?.results?.[0];
  const loadingState = !!result?.error;

  const { openEditor } = useOpenCloseEditor(element);

  return (
    <span {...attributes} id={blockId}>
      <atoms.MagicNumber
        result={codeResult}
        readOnly={readOnly}
        loadingState={loadingState}
        onClick={openEditor}
      ></atoms.MagicNumber>

      <span contentEditable={false} css={css({ display: 'none' })}>
        {children}
      </span>
    </span>
  );
};

const useOpenCloseEditor = (element: BubbleElement) => {
  const editor = useTEditorRef();
  const blockId = element.id;
  const updateOpened = useElementMutatorCallback(editor, element, 'opened');
  const updateValue = useElementMutatorCallback(editor, element, 'formula');

  const { setEditing } = useEditorBubblesContext();
  const openEditor = useCallback(() => {
    setEditing({
      blockId,
      updateValue,
      formula: element.formula,
    });
  }, [blockId, element.formula, setEditing, updateValue]);

  useEffect(
    function onOpened() {
      if (!element.opened) return;

      openEditor();
      updateOpened(false);
    },
    [element.opened, updateOpened, openEditor]
  );

  useEffect(
    function onDelete() {
      return () => {
        setEditing(undefined);
        updateOpened(false);
      };
    },
    [updateOpened, setEditing]
  );

  return { openEditor };
};
