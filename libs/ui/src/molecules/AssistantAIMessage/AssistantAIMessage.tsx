/* eslint decipad/css-prop-named-variable: 0 */

import { DeciAI, Duplicate, ThumbsDown, ThumbsUp } from '../../icons';
import {
  componentCssVars,
  cssVar,
  p13Medium,
  p14Medium,
  p14Regular,
} from '../../primitives';

import { AIResponseType, FeedbackData } from '@decipad/react-contexts';
import { AssistantMessageMarkdown } from '../AssistantMessageMarkdown/AssistantMessageMarkdown';
import { css } from '@emotion/react';
import copyToClipboard from 'copy-to-clipboard';
import { AssistantFeedbackPopUp } from '../AssistantFeedbackPopUp/AssistantFeedbackPopUp';
import { Tooltip } from '../../atoms';
import { useCallback, useMemo } from 'react';
import { useToast } from '@decipad/toast';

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
    width: 16,
    height: 16,

    '& path': {
      fill: componentCssVars('AIAssistantTextColor'),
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
  padding: '6px 12px',
  borderRadius: 8,
  backgroundColor: cssVar('stateDangerBackground'),
  color: cssVar('stateDangerText'),
});

const loadingContentStyles = css(p14Regular, {
  position: 'relative',
  width: '100%',
  lineHeight: '20px',
  padding: '6px',
  borderRadius: 8,
  color: cssVar('textSubdued'),
});

const buttonContainerStyles = css({
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  padding: '6px',
  width: '100%',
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

const tinyButtonStyles = css(p13Medium, {
  height: 24,
  width: 'auto',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 4,
  padding: '0px 8px 0px 6px',
  borderRadius: 4,
  cursor: 'pointer',

  span: {
    marginTop: 2,
  },

  '& > svg': {
    width: 14,
    height: 14,
  },

  '&:hover': {
    backgroundColor: cssVar('backgroundDefault'),
  },

  '&:active': {
    backgroundColor: cssVar('backgroundHeavy'),
  },
});

type AssistantAIMessageProps = {
  readonly text: string;
  readonly type: AIResponseType;
  readonly canRegenerate?: boolean;
  readonly onFeedbackSubmit: () => void;
  readonly feedback: FeedbackData;
  readonly handleRegenerateResponse: () => void;
};

export const AssistantAIMessage: React.FC<AssistantAIMessageProps> = ({
  text,
  type,
  feedback,
  onFeedbackSubmit,
  canRegenerate,
  handleRegenerateResponse,
}) => {
  const toast = useToast();
  const handleSendFeedback = useCallback(
    (rating: 'like' | 'dislike') => async (message: string) => {
      try {
        const response = await fetch('/api/ai/feedback', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            rating,
            message,
            feedback,
          }),
        });
        console.log(response);
        toast.success('Feedback sent');
      } catch (error) {
        console.error(error);
        toast.error('Failed to send feedback');
      } finally {
        onFeedbackSubmit();
      }
    },
    [feedback, onFeedbackSubmit, toast]
  );

  const hasFeedbackData = useMemo(() => !!feedback, [feedback]);

  return (
    <div css={wrapperStyles}>
      <div css={avatarStyles}>
        <DeciAI />
      </div>
      <div css={contentStyles}>
        {type === 'pending' && <div css={loadingContentStyles}>{text}</div>}
        {type === 'error' && <div css={errorContentStyles}>{text}</div>}
        {type === 'success' && <AssistantMessageMarkdown text={text} />}
        {type !== 'pending' && (
          <div css={buttonContainerStyles}>
            {canRegenerate && (
              <button onClick={handleRegenerateResponse} css={buttonStyles}>
                Regenerate
              </button>
            )}
            {hasFeedbackData && (
              <>
                <AssistantFeedbackPopUp
                  onSubmit={handleSendFeedback('like')}
                  trigger={
                    <button
                      css={tinyButtonStyles}
                      data-selected={true}
                      data-testid="like-button"
                    >
                      <ThumbsUp />
                      <span>Like</span>
                    </button>
                  }
                />
                <AssistantFeedbackPopUp
                  onSubmit={handleSendFeedback('dislike')}
                  trigger={
                    <button
                      css={tinyButtonStyles}
                      data-selected={true}
                      data-testid="dislike-button"
                    >
                      <ThumbsDown />
                      <span>Dislike</span>
                    </button>
                  }
                />
              </>
            )}
            {type !== 'error' && (
              <Tooltip
                trigger={
                  <button
                    onClick={() => copyToClipboard(text)}
                    css={tinyButtonStyles}
                    data-testid="copy-button"
                  >
                    <Duplicate />
                    <span>Copy</span>
                  </button>
                }
              >
                Copy response to clipboard
              </Tooltip>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
