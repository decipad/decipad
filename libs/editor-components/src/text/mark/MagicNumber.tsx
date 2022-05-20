import { Result } from '@decipad/computer';
import { PlateComponent } from '@decipad/editor-types';
import { useComputer } from '@decipad/react-contexts';
import { atoms } from '@decipad/ui';
import { css } from '@emotion/react';
import { useEffect, useState } from 'react';

export const MagicNumber: PlateComponent = ({ attributes, text, children }) => {
  const computer = useComputer();
  const exp = text?.text ?? '';
  const [result, setResult] = useState<Result | null>(null);
  useEffect(() => {
    const sub = computer.expressionResultFromText$(exp).subscribe(setResult);
    return () => sub.unsubscribe();
  }, [computer, exp]);

  const loadingState =
    result?.type?.kind === 'type-error' ||
    (result?.type?.kind === 'number' &&
      result?.type?.unit?.args[0].unit === exp);

  return (
    <span {...attributes}>
      <atoms.MagicNumber
        loadingState={loadingState}
        result={result}
      ></atoms.MagicNumber>
      <span contentEditable={false} css={css({ display: 'none' })}>
        {children}
      </span>
    </span>
  );
};
