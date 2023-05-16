import { useCallback, useMemo, useState } from 'react';
import { ELEMENT_JS_BLOCK, PlateComponent } from '@decipad/editor-types';
import { css } from '@emotion/react';
import { assertElementType } from '@decipad/editor-utils';
import { SafeJs } from '@decipad_org/safejs';
import { Button, cssVar, DraggableBlock } from '@decipad/ui';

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
  const [code, setCode] = useState('');
  const worker = useMemo(() => {
    return new SafeJs(
      (msg) => {
        console.log('Message: ', msg);
      },
      (err) => {
        console.log('Error: ', err);
      }
    );
  }, []);

  const runCode = useCallback(() => {
    worker.execute(code);
  }, [code, worker]);

  return (
    <DraggableBlock blockKind="codeLine" element={element} {...attributes}>
      <div css={wrapperStyles} contentEditable={false}>
        <textarea
          rows={6}
          placeholder="Enter your JavaScript code here"
          value={code}
          onChange={(e) => setCode(e.target.value)}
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
  );
};
