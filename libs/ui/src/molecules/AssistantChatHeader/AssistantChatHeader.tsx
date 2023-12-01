import { isFlagEnabled } from '@decipad/feature-flags';
import { css } from '@emotion/react';
import {
  cssVar,
  p12Medium,
  p12Regular,
  p13Medium,
  p14Medium,
} from '../../primitives';

export const wrapperStyles = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '4px 12px',
  backgroundColor: cssVar('backgroundDefault'),
  borderRadius: 12,
});

export const titleStyles = css(p14Medium, {
  color: cssVar('textHeavy'),
  margin: 0,
});

export const buttonStyles = css(p14Medium, {
  height: 24,
  padding: '2px 8px 0px',
  borderRadius: 6,
  color: cssVar('textSubdued'),
  cursor: 'pointer',

  '&:hover': {
    backgroundColor: cssVar('backgroundDefault'),
    color: cssVar('textHeavy'),
  },

  '&:active': {
    backgroundColor: cssVar('backgroundHeavy'),
    color: cssVar('textHeavy'),
  },
});

const labelWrapperStyles = css(p13Medium, {
  padding: '4px',
  backgroundColor: cssVar('backgroundHeavy'),
  borderRadius: '4px',
  display: 'flex',
  gap: '4px',
  alignItems: 'center',
});

const creditsLabelStyles = css({
  color: cssVar('textDisabled'),
});

const creditsStyles = css({
  color: cssVar('textTitle'),
  backgroundColor: cssVar('backgroundHeavier'),
  padding: '0 4px',
  borderRadius: '4px',
});

const titleWrapperStyles = css({
  display: 'flex',
  alignItems: 'center',
  gap: '6px',
});

type AssistantChatHeaderProps = {
  onClear: () => void;
  creditsUsed?: number;
};

export const AssistantChatHeader: React.FC<AssistantChatHeaderProps> = ({
  onClear,
  creditsUsed = 0,
}) => (
  <div css={wrapperStyles}>
    <div css={titleWrapperStyles}>
      <h1 css={titleStyles}>Talk and build with AI</h1>
      {isFlagEnabled('AI_USAGE_COUNT') && (
        <div css={labelWrapperStyles}>
          <p css={creditsLabelStyles}>Credits</p>
          <p css={creditsStyles}>{creditsUsed}</p>
        </div>
      )}
    </div>
    <button css={buttonStyles} onClick={onClear}>
      Clear chat
    </button>
  </div>
);
