/* eslint decipad/css-prop-named-variable: 0 */

import { Message } from '@decipad/react-contexts';
import {
  AssistantChatHeader,
  AssistantMessageInput,
  AssistantMessageList,
} from '@decipad/ui';
import { css } from '@emotion/react';

import { cssVar } from '../../primitives';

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
  readonly regenerateResponse: (id: string) => void;
  readonly clearChat: () => void;
  readonly isGeneratingResponse: boolean;
};

export const AssistantChat: React.FC<AssistantChatProps> = ({
  messages,
  sendMessage,
  regenerateResponse,
  clearChat,
  isGeneratingResponse,
}) => {
  return (
    <div css={wrapperStyles}>
      <AssistantChatHeader onClear={clearChat} />
      <AssistantMessageList
        messages={messages}
        handleRegenerateResponse={regenerateResponse}
      />
      <AssistantMessageInput
        onSubmit={sendMessage}
        isLocked={isGeneratingResponse}
      />
    </div>
  );
};
