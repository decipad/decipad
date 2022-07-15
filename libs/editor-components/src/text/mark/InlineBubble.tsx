import { Result } from '@decipad/computer';
import { PlateComponent } from '@decipad/editor-types';
import { useComputer, useIsEditorReadOnly } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import React, { useEffect, useState } from 'react';
import { useObservable } from 'rxjs-hooks';
import { CodeResult } from "../../../../ui/src/organisms";
import { nanoid } from "nanoid";

export const InlineBubble: PlateComponent = ({
  attributes,
  text,
  children,
}) => {
  const computer = useComputer();
  const [cellId] = useState(nanoid);

  // const exp = text?.text ?? '';
  const exp = '100 + 200';
  const [result, setResult] = useState<Result.Result | null>(null);
  useEffect(() => {
    const sub = computer.expressionResultFromText$(exp).subscribe(setResult);
    return () => sub.unsubscribe();
  }, [computer, exp]);

  const loadingState =
    result?.type?.kind === 'type-error' ||
    (result?.type?.kind === 'number' &&
      result?.type?.unit?.args[0].unit === exp);

  const readOnly = useIsEditorReadOnly();

  const defBlockId = useObservable(() => computer.getBlockId$(exp));

  console.log({ defBlockId, cellId });

  return (
    <span {...attributes}>
      <span css={{ background: 'rgba(22, 22, 22, 0.08)', cursor: 'pointer' }}>
        {result && <CodeResult variant="inline" {...result} />}
      </span>

      <span contentEditable={false} css={css({ display: 'none' })}>
        {children}
      </span>
    </span>
  );
};
