/* eslint decipad/css-prop-named-variable: 0 */

import {
  AssistantChatHeader,
  AssistantMessageInput,
  AssistantMessageList,
} from '@decipad/ui';
import { css } from '@emotion/react';

import { cssVar } from '../../primitives';
import { noop } from '@decipad/utils';
import { Message } from '@decipad/react-contexts';

const wrapperStyles = css({
  position: 'relative',
  display: 'grid',
  overflow: 'hidden',
  gridTemplateRows: '36px auto max-content',
  height: '100%',
  width: '100%',
  padding: 16,
  borderRadius: '16px 0px 0px 16px',
  backgroundColor: cssVar('backgroundMain'),
});

type AssistantChatProps = {
  readonly messages: Message[];
  readonly sendMessage: (content: string) => void;
  readonly clearChat: () => void;
};

export const AssistantChat: React.FC<AssistantChatProps> = ({
  messages,
  sendMessage,
  clearChat,
}) => {
  return (
    <div css={wrapperStyles}>
      <AssistantChatHeader onClear={clearChat} />

      <AssistantMessageList
        messages={messages}
        handleRegenerateResponse={noop}
        handleSendPositiveFeedback={noop}
        handleSendNegativeFeedback={noop}
        isProcessing={false}
        canRegenerateResponse={false}
        canSubmitFeedback={false}
      />

      <AssistantMessageInput onSubmit={sendMessage} isLocked={false} />
    </div>
  );
};
