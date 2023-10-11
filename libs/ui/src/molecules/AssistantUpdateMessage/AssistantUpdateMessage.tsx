/* eslint decipad/css-prop-named-variable: 0 */
import { p14Regular } from '@decipad/ui';
import { Sparkles } from '../../icons';
import { componentCssVars } from '../../primitives';

import { css } from '@emotion/react';

const wrapperStyles = css({
  display: 'flex',
  padding: '8px 20px',
  width: '100%',
  gap: 6,
});

const avatarStyles = css({
  width: 28,
  height: 28,
  margin: '8px 0px 2px',
  padding: 4,
  borderRadius: '50%',
  backgroundColor: componentCssVars('AIAssistantHighlightColor'),
  flexShrink: 0,

  '& svg': {
    width: 20,
    height: 20,

    '& path': {
      stroke: componentCssVars('AIAssistantTextColor'),
    },
  },
});

const contentStyles = css(p14Regular, {
  position: 'relative',
  width: '100%',
  lineHeight: '20px',
  padding: '6px',
  borderRadius: 8,
  color: componentCssVars('AIAssistantTextColor'),

  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: -48,
    width: 48,
    height: '100%',
  },

  '&:hover': {
    boxShadow: `0px 0px 0px 2px ${componentCssVars(
      'AIAssistantHighlightColor'
    )}`,

    '& button': {
      visibility: 'visible',
    },
  },
});

const updateContentStyles = css(p14Regular, {
  position: 'relative',
  width: '100%',
  lineHeight: '20px',
  padding: '6px',
  borderRadius: 8,
  fontWeight: 'bold',
});

export const AssistantUpdateMessage = ({}) => {
  return (
    <div css={wrapperStyles}>
      <div css={avatarStyles}>
        <Sparkles />
      </div>
      <div css={contentStyles}>
        <p css={updateContentStyles}>
          Making changes to document. This could take a minute.
        </p>
      </div>
    </div>
  );
};
