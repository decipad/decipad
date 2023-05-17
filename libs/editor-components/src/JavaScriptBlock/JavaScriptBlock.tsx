import { useCallback, useMemo } from 'react';
import {
  ELEMENT_JS_BLOCK,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import { css } from '@emotion/react';
import { assertElementType } from '@decipad/editor-utils';
import { SafeJs } from '@decipad_org/safejs';
import { Button, cssVar, DraggableBlock } from '@decipad/ui';
import { useNodePath, usePathMutatorCallback } from '@decipad/editor-hooks';

const wrapperStyles = css({
  position: 'relative',
});

const buttonStyles = css({
  position: 'absolute',
  right: '10px',
  bottom: '10px',
});

const blockAreaStyles = css({
  width: '400px',
  height: '400px',
  overflow: 'scroll',
  backgroundColor: cssVar('tintedBackgroundColor'),
  padding: '10px',
});

export const JavaScriptBlock: PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  assertElementType(element, ELEMENT_JS_BLOCK);

  const editor = useTEditorRef();
  const path = useNodePath(element);

  const mutateCode = usePathMutatorCallback(editor, path, 'code');

  const worker = useMemo(() => {
    return new SafeJs(
      (_msg) => {},
      (_err) => {}
    );
  }, []);

  const runCode = useCallback(() => {
    worker.execute(element.code);
  }, [element.code, worker]);

  return (
    <div {...attributes} contentEditable={false} id={element.id}>
      <DraggableBlock blockKind="interactive" element={element}>
        <div css={wrapperStyles} contentEditable={false}>
          <textarea
            rows={6}
            placeholder="Enter your JavaScript code here"
            value={element.code}
            onChange={(e) => mutateCode(e.target.value)}
            css={blockAreaStyles}
          />
          <div css={buttonStyles}>
            <Button type="primaryBrand" onClick={runCode}>
              Run Code
            </Button>
          </div>
        </div>
        <div css={{ display: 'none' }}>{children}</div>
      </DraggableBlock>
    </div>
  );
};
