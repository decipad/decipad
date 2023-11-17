/* eslint decipad/css-prop-named-variable: 0 */

import { css } from '@emotion/react';
import { LayoutGroup, motion } from 'framer-motion';
import { deciOverflowYStyles } from '../../styles/scrollbars';
import {
  componentCssVars,
  cssVar,
  p13Medium,
  p14Medium,
} from '../../primitives';
import {
  ChatAssistantMessage,
  ChatUserMessage,
  ChatEventMessage,
  ChatEventGroupMessage,
} from '../../molecules';
import { Message } from '@decipad/react-contexts';
import { useLayoutEffect, useRef } from 'react';

const wrapperStyles = css({
  position: 'relative',
  width: 616,
  height: '100%',
});

const containerStyles = css(
  {
    position: 'absolute',
    overflowX: 'hidden',
    width: 624,
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
  },
  deciOverflowYStyles
);

const listStyles = css({
  display: 'flex',
  flexDirection: 'column',
  padding: 8,
  width: 616,
});

const buttonContainerStyles = css({
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  padding: '12px 20px',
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

  '&:disabled': {
    opacity: 0.5,
    cursor: 'not-allowed',
    pointerEvents: 'none',
  },
});

const secondaryButtonStyles = css(p13Medium, {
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

  '&:disabled': {
    opacity: 0.5,
    cursor: 'not-allowed',
    pointerEvents: 'none',
  },
});

const messageWrapperStyles = css({
  width: '100%',
});

type AssistantMessageListProps = {
  readonly messages: Message[];
  readonly isProcessing: boolean;
  readonly canRegenerateResponse: boolean;
  readonly canSubmitFeedback: boolean;
  readonly handleRegenerateResponse: () => void;
  readonly handleSendPositiveFeedback: (message: string) => void;
  readonly handleSendNegativeFeedback: (message: string) => void;
};

export const AssistantMessageList: React.FC<AssistantMessageListProps> = ({
  messages,
  isProcessing,
  canRegenerateResponse,
  canSubmitFeedback,
  handleRegenerateResponse,
  handleSendPositiveFeedback,
  handleSendNegativeFeedback,
}) => {
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    const container = chatContainerRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  };

  useLayoutEffect(() => {
    scrollToBottom();
  }, [messages]);

  return (
    <motion.div css={wrapperStyles}>
      <motion.div css={containerStyles} layoutScroll ref={chatContainerRef}>
        <motion.div
          css={listStyles}
          data-testid="assistant-message-list"
          layout
        >
          <LayoutGroup>
            {messages.map((entry) => {
              const { id, type } = entry;

              if (type === 'user') {
                return (
                  <motion.div
                    layout="position"
                    css={messageWrapperStyles}
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.15 }}
                  >
                    <ChatUserMessage key={id} message={entry} />
                  </motion.div>
                );
              }

              if (type === 'assistant') {
                return (
                  <motion.div
                    layout="position"
                    css={messageWrapperStyles}
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.15 }}
                  >
                    <ChatAssistantMessage key={id} message={entry} />
                  </motion.div>
                );
              }

              if (type === 'event') {
                const { events, status } = entry;
                if (events) {
                  return (
                    <motion.div
                      layout="position"
                      css={messageWrapperStyles}
                      initial={{ opacity: 0, scale: 0.9 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.15 }}
                    >
                      <ChatEventGroupMessage
                        key={id}
                        status={status}
                        events={events}
                      />
                    </motion.div>
                  );
                }
                return (
                  <motion.div
                    layout="position"
                    css={messageWrapperStyles}
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.15 }}
                  >
                    <ChatEventMessage key={id} message={entry} />
                  </motion.div>
                );
              }

              return null;
            })}
          </LayoutGroup>
        </motion.div>
        {/* <div css={buttonContainerStyles}>
        <button
          hidden
          onClick={handleRegenerateResponse}
          disabled={isProcessing || !canRegenerateResponse}
          css={buttonStyles}
        >
          Regenerate
        </button>

        {canSubmitFeedback && (
          <>
            <AssistantFeedbackPopUp
              onSubmit={handleSendPositiveFeedback}
              trigger={
                <button
                  css={secondaryButtonStyles}
                  disabled={isProcessing}
                  data-testid="like-button"
                >
                  <ThumbsUp />
                  <span>Like</span>
                </button>
              }
            />
            <AssistantFeedbackPopUp
              onSubmit={handleSendNegativeFeedback}
              trigger={
                <button
                  css={secondaryButtonStyles}
                  disabled={isProcessing}
                  data-testid="dislike-button"
                >
                  <ThumbsDown />
                  <span>Dislike</span>
                </button>
              }
            />
          </>
        )}
      </div> */}
      </motion.div>
    </motion.div>
  );
};
