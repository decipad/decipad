import { atoms } from '@decipad/ui';
import { PlateComponent } from '@decipad/editor-types';
import { useComputer } from '@decipad/react-contexts';
import { useEffect, useState } from 'react';
import { distinctUntilChanged, map } from 'rxjs';
import { Result } from '@decipad/language';

export const InlineVariable: PlateComponent<{ hideVariable?: boolean }> = ({
  attributes,
  text,
  children,
  hideVariable = false,
}) => {
  const computer = useComputer();
  const varName = text?.text ?? '';
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    const sub = computer.results
      .pipe(
        map(() => computer.getVariable(varName)),
        distinctUntilChanged()
      )
      .subscribe(setResult);
    return () => sub.unsubscribe();
  }, [computer, varName]);

  return (
    <span {...attributes}>
      <atoms.InlineVariable hideVariable={hideVariable} result={result}>
        {children}
      </atoms.InlineVariable>
    </span>
  );
};
