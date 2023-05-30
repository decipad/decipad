import { memo, useCallback, useEffect, useState } from 'react';
import { IntegrationTypes } from '@decipad/editor-types';
import { useWorker } from 'libs/editor-components/src/JavaScriptBlock/useWorker';
import { pushResultToComputer } from '@decipad/live-connect';
import { Stage, useComputer } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { CircularArrow } from 'libs/ui/src/icons';
import { MaybeResultFromWorker } from '../utils';
import { Dialog, WrapperIntegrationModalDialog } from '@decipad/ui';
import { Connection } from '../Connections/Connection';
import { Result } from '@decipad/computer';
import { ResultPreview } from '../Connections/ResultPreview';

interface CodeIntegrationProps {
  id: string;
  varName: string;
  blockOptions: IntegrationTypes.CodeBlockIntegration;
}

/**
 * Code block integration, child of the regular IntegrationBlock
 * This component handles the execution of user code, and also
 * pushing it to the computer.
 */
export const CodeIntegration = memo(function CodeIntegration({
  blockOptions,
  id,
  varName,
}: CodeIntegrationProps) {
  const computer = useComputer();

  const [open, setOpen] = useState(false);
  const [localCode, setLocalCode] = useState(blockOptions.code);
  const [stage, setStage] = useState<Stage>('connect');
  const [resultPreview, setResultPreview] = useState<Result.Result | undefined>(
    undefined
  );

  useEffect(() => {
    const result = MaybeResultFromWorker(blockOptions.latestResult);
    if (result) {
      pushResultToComputer(computer, id, varName, result);
    }
  }, [computer, blockOptions.latestResult, id, varName]);

  const worker = useWorker(
    useCallback(
      (message) => {
        const result = MaybeResultFromWorker(message);
        if (result) {
          pushResultToComputer(computer, id, varName, result);
        }
      },
      [computer, id, varName]
    ),
    useCallback((m) => console.log(m), [])
  );

  return (
    <div
      css={mainStyles}
      onClick={() => {
        worker?.execute(blockOptions.code);
      }}
    >
      <CircularArrow />
      <p>Edit Data</p>
      <Dialog open={open} setOpen={setOpen}>
        <WrapperIntegrationModalDialog
          title="Code Connection"
          tabStage={stage}
          showTabs
          isConnectDisabled={false}
          onTabClick={(newStage) => setStage(newStage)}
          onBack={() => {}}
          onContinue={() => {}}
          setOpen={setOpen}
        >
          {stage === 'connect' ? (
            <Connection
              type="codeconnection"
              setResultPreview={setResultPreview}
            />
          ) : stage === 'map' ? (
            <ResultPreview
              result={resultPreview}
              name={varName}
              setName={() => {}}
            />
          ) : null}
        </WrapperIntegrationModalDialog>
      </Dialog>
    </div>
  );
});

const mainStyles = css({
  width: '16px',
  height: '100%',
  display: 'grid',
  alignItems: 'center',
  alignSelf: 'stretch',
});
