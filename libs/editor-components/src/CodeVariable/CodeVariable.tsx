import { PlateComponent, RichText } from '@decipad/editor-types';
import { useResult } from '@decipad/react-contexts';
import { atoms } from '@decipad/ui';
import { useRef } from 'react';

interface VariableInfo {
  blockId: string;
  variableName: string;
  isDeclaration: boolean;
}
type CodeLeaf = PlateComponent<{
  leaf: RichText & VariableInfo;
}>;

export const CodeVariable: CodeLeaf = ({
  attributes,
  children,
  leaf: { variableName, blockId, isDeclaration },
}) => {
  const rootRef = useRef<HTMLSpanElement>(null);

  const blockResult = useResult(blockId, rootRef.current);
  const vars = blockResult?.results?.[0]?.visibleVariables;
  const variableMissing = isDeclaration ? false : !vars?.has(variableName);

  return (
    <span ref={rootRef} {...attributes}>
      <atoms.CodeVariable
        variableName={variableName}
        variableMissing={variableMissing}
        isDeclaration={isDeclaration}
      >
        {children}
      </atoms.CodeVariable>
    </span>
  );
};
