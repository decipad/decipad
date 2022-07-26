import {
  BubbleElement,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import { useEditorBubblesContext, useResult } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { useCallback } from 'react';
import { organisms } from '@decipad/ui';
import { useElementMutatorCallback } from '@decipad/editor-utils';
import { getDefined } from '@decipad/utils';

export const InlineBubble: PlateComponent = ({
  attributes,
  children,
  ...rest
}) => {
  const editor = useTEditorRef();
  const element = getDefined(rest?.element as BubbleElement);

  const blockId = element.id;
  const result = useResult(blockId);
  const updateValue = useElementMutatorCallback(editor, element, 'formula');

  const { setEditing } = useEditorBubblesContext();
  const openEditor = useCallback(() => {
    const { name, expression } = splitFormula(element.formula);
    setEditing({
      blockId,
      updateValue,
      variableName: name,
      expression,
    });
  }, [blockId, element.formula, setEditing, updateValue]);

  const codeResult = result?.results?.[0];

  return (
    <span {...attributes} id={blockId}>
      <span
        css={{ color: '#749640', fontWeight: 500, cursor: 'pointer' }}
        onClick={openEditor}
      >
        {codeResult && (
          <organisms.CodeResult variant="inline" {...codeResult} />
        )}
      </span>

      <span contentEditable={false} css={css({ display: 'none' })}>
        {children}
      </span>
    </span>
  );
};

// TODO: better way
const splitFormula = (formula: string) => {
  const [rawName, ...rest] = formula.split('=');
  const expression = rest.join('=').trim();
  const name = rawName.trim();

  return { name, expression };
};
