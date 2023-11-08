/* eslint decipad/css-prop-named-variable: 0 */

import { css } from '@emotion/react';
import { deciOverflowYStyles } from '../../styles/scrollbars';
import { ThumbsDown, ThumbsUp } from '../../icons';
import {
  componentCssVars,
  cssVar,
  p13Medium,
  p14Medium,
} from '../../primitives';
import {
  ChatAssistantMessage,
  AssistantFeedbackPopUp,
  ChatUserMessage,
  ChatEventMessage,
} from '../../molecules';
import { EventMessage, Message } from '@decipad/react-contexts';
import { useMemo } from 'react';

const wrapperStyles = css(
  {
    position: 'relative',
    overflowX: 'hidden',
    width: 640,
    height: '100%',
    display: 'flex',
    flexDirection: 'column-reverse',
    justifyContent: 'flex-end',
  },
  deciOverflowYStyles
);

const listStyles = css({
  display: 'flex',
  flexDirection: 'column',
  padding: '8px 16px',
  width: 632,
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

type AssistantMessageListProps = {
  readonly messages: Message[];
  readonly isProcessing: boolean;
  readonly canRegenerateResponse: boolean;
  readonly canSubmitFeedback: boolean;
  readonly handleRegenerateResponse: () => void;
  readonly handleSendPositiveFeedback: (message: string) => void;
  readonly handleSendNegativeFeedback: (message: string) => void;
};

type GroupedOrSingleMessage = Message | EventMessage[];

export const AssistantMessageList: React.FC<AssistantMessageListProps> = ({
  messages,
  isProcessing,
  canRegenerateResponse,
  canSubmitFeedback,
  handleRegenerateResponse,
  handleSendPositiveFeedback,
  handleSendNegativeFeedback,
}) => {
  // We use this to group events by group id
  const formatMessages = (data: Message[]): GroupedOrSingleMessage[] => {
    const formattedMessages: GroupedOrSingleMessage[] = [];
    const groupMapping: { [key: string]: EventMessage[] } = {};

    for (const item of data) {
      if (item.groupId) {
        if (!groupMapping[item.groupId]) {
          groupMapping[item.groupId] = [];
        }
        groupMapping[item.groupId].push(item);
      }
    }

    for (const item of data) {
      if (item.groupId) {
        // If this item's group has not been added to formattedMessages yet, add it
        if (groupMapping[item.groupId]) {
          formattedMessages.push(groupMapping[item.groupId]);
          delete groupMapping[item.groupId]; // Remove reference to avoid duplicates
        }
      } else {
        // If no groupId, just push the item itself
        formattedMessages.push(item);
      }
    }

    return formattedMessages;
  };

  const formattedMessages = useMemo(() => formatMessages(messages), [messages]);

  return (
    <div css={wrapperStyles}>
      <div css={buttonContainerStyles}>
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
      </div>
      <div css={listStyles} data-testid="assistant-message-list">
        {JSON.stringify(messages)}
        <ChatEventMessage
          key={'asdasd'}
          message={{
            id: 'asd',
            content: 'Hello there',
            role: 'assistant',
            type: 'event',
            replyTo: 'asdasd',
          }}
        />
        <ChatEventMessage
          key={'asdasd'}
          message={{
            id: 'asd',
            content: 'Hello there',
            role: 'assistant',
            type: 'event',
            replyTo: 'asdasd',
          }}
        />
        <ChatEventMessage
          key={'asdasd'}
          message={{
            id: 'asd',
            content: 'Hello there',
            role: 'assistant',
            type: 'event',
            replyTo: 'asdasd',
          }}
        />
        {formattedMessages.map((entry) => {
          if (!Array.isArray(entry)) {
            const { id, role, type } = entry;

            if (type === 'message') {
              if (role === 'user') {
                return <ChatUserMessage key={id} message={entry} />;
              }

              if (role === 'assistant') {
                return <ChatAssistantMessage key={id} message={entry} />;
              }

              return null;
            }
            if (type === 'event') {
              return <ChatEventMessage key={id} message={entry} />;
            }
            if (type === 'error') {
              return 'Error';
            }
            return null;
          }
          return (
            <div key={entry[0].groupId} css={{ border: '1px solid red' }}>
              {entry.map((event) => (
                <ChatEventMessage key={event.id} message={event} />
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
};
