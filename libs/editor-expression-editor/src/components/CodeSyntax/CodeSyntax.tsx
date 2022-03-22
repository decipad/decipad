import { css } from '@emotion/react';
import { PlatePluginComponent } from '@udecode/plate';
import { primitives } from '@decipad/ui';

const leafStylesByTokenType = {
  number: css({
    ...primitives.setCssVar(
      'currentTextColor',
      primitives.cssVar('strongTextColor')
    ),
  }),
  identifier: css(primitives.p32Medium, {
    ...primitives.setCssVar(
      'currentTextColor',
      primitives.cssVar('weakTextColor')
    ),
    fontSize: '80%',
  }),
};

type TokenType = keyof typeof leafStylesByTokenType;

export const CodeSyntax: PlatePluginComponent = ({
  attributes,
  children,
  leaf,
}) => {
  const leafStyle = leafStylesByTokenType[leaf.tokenType as TokenType];
  return (
    <span {...attributes} css={leafStyle}>
      {children}
    </span>
  );
};
