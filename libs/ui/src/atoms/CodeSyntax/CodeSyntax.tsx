import { css } from '@emotion/react';
import { PlatePluginComponent } from '@udecode/plate';
import { cssVar, setCssVar, grey500 } from '../../primitives';

const leafStylesByTokenType = {
  number: css({
    ...setCssVar('currentTextColor', cssVar('strongTextColor')),
  }),
  identifier: css({
    color: grey500.rgb,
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
