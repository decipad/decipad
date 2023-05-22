import { ChangeEvent, useCallback, useEffect, useState } from 'react';
import { useDebounce } from 'use-debounce';
import {
  ELEMENT_JS_BLOCK,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import { css } from '@emotion/react';
import { pushResultToComputer } from '@decipad/live-connect';
import { assertElementType } from '@decipad/editor-utils';
import { Button, cssVar, DraggableBlock, icons } from '@decipad/ui';
import { useNodePath, usePathMutatorCallback } from '@decipad/editor-hooks';
import { importFromUnknownJson } from '@decipad/import';
import { useComputer } from '@decipad/react-contexts';
import { useWorker } from './useWorker';

const wrapperStyles = css({
  position: 'relative',
  width: '660px',
  height: '524px',
});

const buttonStyles = css({
  position: 'absolute',
  right: '0',
  bottom: '0',
});

const outputWrapperStyles = css({
  borderRadius: '0 0 12px 12px',
  height: '113px', // as per design
  backgroundColor: cssVar('highlightColor'),
  marginTop: '-3px',
  borderBottom: `1px solid ${cssVar('borderHighlightColor')}`,
  padding: '10px',
});

const inputNameStyles = css({
  width: '100%',
  padding: '10px',
  backgroundColor: cssVar('highlightColor'),
  borderBottom: `1px solid ${cssVar('borderHighlightColor')}`,
});

const blockAreaStyles = css({
  width: '100%',
  height: '351px', // as per design
  overflow: 'scroll',
  padding: '10px',
  resize: 'none',
  backgroundColor: cssVar('highlightColor'),
  borderBottom: `1px solid ${cssVar('borderHighlightColor')}`,
});

const iconWrapper = css({
  width: '16px',
  height: '16px',
  display: 'inline-block',
  marginTop: '-2px',
  verticalAlign: 'middle',
});

const outputStyles = css({
  padding: '2px 0',
});

const stopExecutionStyles = css({
  color: cssVar('variableHighlightTextColor'),
});

const outputLabelStyles = css({
  marginBottom: '10px',
  display: 'inline-block',
});

const outputErrorLabel = css({
  color: cssVar('errorColor'),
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

  const mutateVarName = usePathMutatorCallback(editor, path, 'varName');
  const mutateCode = usePathMutatorCallback(editor, path, 'code');
  const mutateCodeResult = usePathMutatorCallback(editor, path, 'codeResult');

  // Settings the code straight onto the element,
  // makes the selection of the text area jump, so we need some
  // middleman to set the code.
  const [code, setCode] = useState(element.code);
  const [varName, setVarName] = useState(element.varName);
  const [debouncedVarName] = useDebounce(varName, 500);

  const [startExecution, setStartExecution] = useState('');
  const [stopExecution, setStopExecution] = useState('');
  const [errorExecution, setErrorExecution] = useState('');

  const handleCode = useCallback((e: ChangeEvent<HTMLTextAreaElement>) => {
    setCode(e.target?.value);
    setStartExecution('');
    setStopExecution('');
    setErrorExecution('');
  }, []);

  // Load the latest result from element to the block variable
  // Or change the name when varname changes.
  useEffect(() => {
    try {
      const result = Buffer.from(element.codeResult, 'base64').toString();
      const parsedResult = importFromUnknownJson(JSON.parse(result), {});
      pushResultToComputer(
        computer,
        element.id,
        debouncedVarName,
        parsedResult
      );
    } catch (e) {
      // Unable to parse latest result.
      console.error(e);
    }
    // We don't want to change when element.codeResult changes, as this would result in double evaluation
    // eslint-disable-next-line
  }, [computer, element.id, debouncedVarName]);

  useEffect(() => {
    mutateCode(code);
  }, [code, mutateCode]);

  useEffect(() => {
    mutateVarName(varName);
  }, [mutateVarName, varName]);

  const msgStream = useCallback(
    (msg: string) => {
      const encodedMsg = Buffer.from(msg).toString('base64');

      try {
        const jsonMsg = JSON.parse(msg);
        if (jsonMsg == null) {
          setStopExecution(
            'Done! Function returned undefined/null, ignore this if its intentional.'
          );
          return;
        }

        const res = importFromUnknownJson(jsonMsg, {});
        pushResultToComputer(computer, element.id, debouncedVarName, res);
        mutateCodeResult(encodedMsg);

        setStopExecution('Completed!');
      } catch (error) {
        console.error(error);
      }
    },
    [mutateCodeResult, computer, element.id, debouncedVarName]
  );

  const errorStream = useCallback((err: Error) => {
    setErrorExecution(err.message);
  }, []);

  const worker = useWorker(element.id, [msgStream, errorStream]);

  const runCode = useCallback(() => {
    setStartExecution('Starting...');
    worker.execute(element.code);
  }, [element.code, worker]);

  return (
    <div {...attributes} contentEditable={false} id={element.id}>
      <DraggableBlock blockKind="interactive" element={element}>
        <div css={wrapperStyles} contentEditable={false}>
          <input
            value={varName}
            onChange={(e) => setVarName(e.target.value)}
            css={inputNameStyles}
          />
          <textarea
            rows={6}
            placeholder="const response = await fetch('https://myapi.com/endpoint');"
            value={code}
            onChange={handleCode}
            css={blockAreaStyles}
          />
          <div css={outputWrapperStyles}>
            <div css={iconWrapper}>
              <icons.Code />
            </div>
            <span css={outputLabelStyles}>Output</span>
            <div css={outputStyles}>{startExecution}</div>
            {errorExecution && (
              <div css={outputStyles}>
                <span css={outputErrorLabel}>[Error] </span>
                {errorExecution}
              </div>
            )}
            <div css={[outputStyles, stopExecutionStyles]}>{stopExecution}</div>
          </div>
          <div css={buttonStyles}>
            <Button
              type="primaryBrand"
              onClick={runCode}
              disabled={code === ''}
            >
              Run Code
            </Button>
          </div>
        </div>
        <div css={{ display: 'none' }}>{children}</div>
      </DraggableBlock>
    </div>
  );
};
