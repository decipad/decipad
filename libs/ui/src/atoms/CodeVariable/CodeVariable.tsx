import { css } from '@emotion/react';
import { ReactNode } from 'react';
import { cssVar } from '../../primitives';
import { codeBlock } from '../../styles';

const varStyles = css(codeBlock.variableStyles, {
  padding: '2px 6px',
  borderRadius: '6px',
});

const missingStyles = css({
  backgroundColor: cssVar('unknownIdentifierHighlightColor'),
  color: cssVar('unknownIdentifierHighlightTextColor'),
});

interface CodeVariableProps {
  readonly children: ReactNode;
  readonly variableMissing?: boolean;
  readonly variableName?: string;
  readonly isDeclaration?: boolean;
}
export const CodeVariable = ({
  children,
  variableMissing = false,
  variableName,
  isDeclaration = false,
}: CodeVariableProps): ReturnType<React.FC> => {
  const pointyStylesInW3C = { cursor: 'pointer' };

  const hash = `#var-${variableName}`;
  const element = (
    <span css={[varStyles, variableMissing && missingStyles]}>{children}</span>
  );

  // question: should this behaviour differently in readonly mode?
  return variableName ? (
    isDeclaration ? (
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
    )
  ) : (
    element
  );
};
