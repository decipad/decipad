/* eslint decipad/css-prop-named-variable: 0 */
import { Tooltip, p13Regular, p14Regular } from '@decipad/ui';
import { Sparkles } from '../../icons';
import { componentCssVars, cssVar, p14Medium } from '../../primitives';

import { AIResponseRating } from '@decipad/react-contexts';
import { AssistantMessageMarkdown } from '../AssistantMessageMarkdown/AssistantMessageMarkdown';
import { css } from '@emotion/react';

const wrapperStyles = css({
  display: 'flex',
  padding: '8px 0px',
  width: '100%',
  gap: 8,
});

const avatarStyles = css({
  width: 28,
  height: 28,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  margin: '2px 0px',
  flexShrink: 0,
  borderRadius: '50%',
  backgroundColor: componentCssVars('AIAssistantBackgroundColor'),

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
  padding: '2px 0px',
  color: cssVar('textHeavy'),
  borderRadius: 8,

  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: -40,
    width: 40,
    height: '100%',
  },
});

const errorContentStyles = css(p14Regular, {
  position: 'relative',
  width: '100%',
  lineHeight: '20px',
  padding: '6px',
  borderRadius: 8,
  color: cssVar('stateDangerBackground'),
});

const buttonContainerStyles = css({
  display: 'flex',
  justifyContent: 'space-between',
  padding: '6px',
  width: '100%',
});

const buttonGroupStyles = css({
  display: 'flex',
  gap: 8,
});

const buttonStyles = css(p14Medium, {
  height: 28,
  padding: '1px 8px 0px',
  borderRadius: 4,
  backgroundColor: componentCssVars('AIAssistantBackgroundColor'),
  color: componentCssVars('AIAssistantTextColor'),
  cursor: 'pointer',

  '&:hover': {
    backgroundColor: componentCssVars('AIAssistantBackgroundHoverColor'),
    color: componentCssVars('AIAssistantTextColor'),
  },

  '&:active': {
    boxShadow: `0px 0px 0px 2px ${cssVar('backgroundDefault')}`,
  },
});

const tooltipTextStyles = css(p13Regular, {
  margin: 0,
  color: componentCssVars('AIAssistantTextColor'),
  textAlign: 'center',
});

type AssistantAIMessageProps = {
  readonly text: string | null;
  readonly rating?: AIResponseRating;
  readonly handleLikeResponse: () => void;
  readonly handleDislikeResponse: () => void;
  readonly handleRegenerateResponse: () => void;
  readonly handleSuggestChanges: () => void;
};

export const AssistantAIMessage: React.FC<AssistantAIMessageProps> = ({
  text,
  rating,
  handleLikeResponse,
  handleDislikeResponse,
  handleRegenerateResponse,
  handleSuggestChanges,
}) => {
  return (
    <div css={wrapperStyles}>
      <div css={avatarStyles}>
        <Sparkles />
      </div>
      <div css={contentStyles}>
        {text ? (
          <AssistantMessageMarkdown text={text || ''} />
        ) : (
          <p css={errorContentStyles}>There was an error processing request</p>
        )}
        <div css={buttonContainerStyles}>
          <div css={buttonGroupStyles}>
            <Tooltip
              trigger={
                <button onClick={handleSuggestChanges} css={buttonStyles}>
                  Insert changes
                </button>
              }
            >
              <p css={tooltipTextStyles}>
                Insert suggested changes to the notebook and create all
                necessary items
              </p>
            </Tooltip>
            <button onClick={handleRegenerateResponse} css={buttonStyles}>
              Regenerate
            </button>
          </div>
          <div css={buttonGroupStyles}>
            <button
              onClick={handleLikeResponse}
              css={buttonStyles}
              data-selected={rating === 'like'}
              data-testid="like-button"
            >
              Like
            </button>
            <button
              onClick={handleDislikeResponse}
              css={buttonStyles}
              data-selected={rating === 'dislike'}
              data-testid="dislike-button"
            >
              Dislike
            </button>
            <button
              onClick={handleDislikeResponse}
              css={buttonStyles}
              data-selected={rating === 'dislike'}
              data-testid="dislike-button"
            >
              Copy
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
