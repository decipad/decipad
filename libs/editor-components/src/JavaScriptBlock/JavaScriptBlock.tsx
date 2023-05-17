import { useCallback, useEffect, useState } from 'react';
import {
  ELEMENT_JS_BLOCK,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import { css } from '@emotion/react';
import { pushResultToComputer } from '@decipad/live-connect';
import { assertElementType } from '@decipad/editor-utils';
import { Button, cssVar, DraggableBlock } from '@decipad/ui';
import { useNodePath, usePathMutatorCallback } from '@decipad/editor-hooks';
import { importFromUnknownJson } from '@decipad/import';
import { useComputer } from '@decipad/react-contexts';
import { useWorker } from './useWorker';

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
  const computer = useComputer();
  const path = useNodePath(element);

  const mutateCode = usePathMutatorCallback(editor, path, 'code');
  const mutateCodeResult = usePathMutatorCallback(editor, path, 'codeResult');

  // Settings the code straight onto the element,
  // makes the selection of the text area jump, so we need some
  // middleman to set the code.
  const [code, setCode] = useState(element.code);
  useEffect(() => {
    mutateCode(code);
  }, [code, mutateCode]);

  const msgStream = useCallback(
    (msg: string) => {
      const encodedMsg = Buffer.from(msg).toString('base64');

      try {
        const res = importFromUnknownJson(JSON.parse(msg), {});
        pushResultToComputer(computer, element.id, 'jsblocky', res);
      } catch (error) {
        // do-nothing
      }

      mutateCodeResult(encodedMsg);
    },
    [mutateCodeResult, computer, element.id]
  );

  const worker = useWorker(element.id, [msgStream, (_err) => {}]);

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
    </div>
  );
};
