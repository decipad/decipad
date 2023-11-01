/* eslint decipad/css-prop-named-variable: 0 */

import { Message } from '@decipad/react-contexts';
import {
  AssistantChatHeader,
  AssistantMessageInput,
  AssistantMessageList,
} from '@decipad/ui';
import { css } from '@emotion/react';

import { cssVar } from '../../primitives';
import { noop } from '@decipad/utils';

const wrapperStyles = css({
  position: 'relative',
  display: 'grid',
  overflow: 'hidden',
  gridTemplateRows: '56px auto max-content',
  height: '100%',
  width: '100%',
  backgroundColor: cssVar('backgroundMain'),
});

type AssistantChatProps = {
  readonly messages: Message[];
  readonly sendMessage: (content: string) => void;
  readonly clearChat: () => void;
  readonly isGeneratingResponse: boolean;
  readonly isGeneratingChanges: boolean;
};

export const AssistantChat: React.FC<AssistantChatProps> = ({
  messages,
  sendMessage,
  clearChat,
  isGeneratingResponse,
  isGeneratingChanges,
}) => {
  return (
    <div css={wrapperStyles}>
      <AssistantChatHeader onClear={clearChat} />

      <AssistantMessageList
        messages={messages}
        handleRegenerateResponse={noop}
        handleSendPositiveFeedback={noop}
        handleSendNegativeFeedback={noop}
        isProcessing={isGeneratingResponse || isGeneratingChanges}
        canRegenerateResponse={false}
        canSubmitFeedback={false}
      />

      <AssistantMessageInput
        onSubmit={sendMessage}
        isLocked={isGeneratingResponse}
      />
    </div>
  );
};
