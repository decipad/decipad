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

  const element = (
    <span ref={rootRef} {...attributes}>
      <atoms.CodeVariable variableMissing={variableMissing}>
        {children}
      </atoms.CodeVariable>
    </span>
  );

  const pointyStylesInW3C = { cursor: 'pointer' };

  const hash = `#var-${variableName}`;

  return isDeclaration ? (
    <span id={hash}>{element}</span>
  ) : variableMissing ? (
    element
  ) : (
    <a
      href={hash}
      style={pointyStylesInW3C}
      onClick={(ev) => {
        const el = document.getElementById(hash);
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        ev.stopPropagation();
      }}
    >
      {element}
    </a>
  );
};
