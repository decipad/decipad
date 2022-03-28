import { atoms } from '@decipad/ui';
import { PlateComponent, RichText } from '@decipad/editor-types';
import { useRef } from 'react';
import { useResult } from '@decipad/react-contexts';

type CodeLeaf = PlateComponent<{
  leaf: RichText & { variableName: string; blockId: string };
}>;

export const CodeVariable: CodeLeaf = ({
  attributes,
  children,
  leaf: { variableName, blockId },
}) => {
  const rootRef = useRef<HTMLSpanElement>(null);

  const vars = useResult(blockId)?.results?.[0]?.visibleVariables;

  return (
    <span ref={rootRef} {...attributes}>
      <atoms.CodeVariable variableExists={vars?.has(variableName) ?? false}>
        {children}
      </atoms.CodeVariable>
    </span>
  );
};
