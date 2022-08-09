import { useEffect } from 'react';
import {
  EvalElement,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import { getNodeString } from '@udecode/plate';
import { useElementMutatorCallback } from '@decipad/editor-utils';
import { DraggableBlock } from '@decipad/editor-components';
import { code, cssVar } from '@decipad/ui';
import { css } from '@emotion/react';
import { evalUnsafeCode } from './evalUnsafeCode';

export const EvalCodeArea: PlateComponent = (props) => {
  const editor = useTEditorRef();
  const element = props.element as EvalElement;
  const unsafeCode = getNodeString(element);
  const updateResult = useElementMutatorCallback(editor, element, 'result');

  useEffect(
    () => evalUnsafeCode(unsafeCode, updateResult),
    [updateResult, unsafeCode]
  );

  return (
    <DraggableBlock blockKind="codeLine" element={element}>
      <div css={containerStyles} {...props.attributes} spellCheck={false}>
        {props.children}
      </div>
    </DraggableBlock>
  );
};

const containerStyles = css(code, {
  gridArea: 'code',

  marginTop: '16px',
  padding: '4px 10px',
  borderRadius: '10px',
  border: `1px solid ${cssVar('strongHighlightColor')}`,
});
