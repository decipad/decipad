import { useActiveEditor, type EditorController } from '@decipad/notebook-tabs';
import {
  type Message,
  useAIChatHistory,
  AssistantMessage,
} from '@decipad/react-contexts';
import { useToast } from '@decipad/toast';

import { nanoid } from 'nanoid';
import { useCallback, useMemo, useRef, useState } from 'react';
import { useNotebookAssistantHelper } from './useNotebookAssistantHelper';
import { useChatAssistantHelper } from './useChatAssistantHelper';
import { insertNodes } from '@udecode/plate';

export const useAssistantChat = (
  notebookId: string,
  controller: EditorController
) => {
  const [
    chats,
    feedback,
    addMessage,
    deleteMessage,
    updateMessage,
    clearMessages,
    clearFeedback,
    updateFeedback,
    updateFeedbackElaspedTime,
  ] = useAIChatHistory((state) => [
    state.chats,
    state.feedback,
    state.addMessage,
    state.deleteMessage,
    state.updateMessage,
    state.clearMessages,
    state.clearFeedback,
    state.updateFeedback,
    state.updateFeedbackElaspedTime,
  ]);

  const messages = useMemo(() => chats[notebookId] ?? [], [chats, notebookId]);

  const clearChat = () => {
    clearMessages(notebookId)();
    clearFeedback();
  };
  const handleAddMessage = addMessage(notebookId);
  const handleUpdateMessage = updateMessage(notebookId);
  const handleDeleteMessage = deleteMessage(notebookId);

  const [isGeneratingResponse, setIsGeneratingResponse] = useState(false);

  const toast = useToast();

  const getAssistantMessageReplyToFromId = useCallback(
    (id: string) => {
      const assistantMessage = messages.find((message) => message.id === id);
      if (!assistantMessage) {
        return null;
      }
      return assistantMessage.replyTo;
    },
    [messages]
  );

  const getUserMessageFromReplyTo = useCallback(
    (replyTo: string) => {
      const userMessage = messages.find((message) => message.id === replyTo);
      if (!userMessage) {
        return null;
      }
      return userMessage;
    },
    [messages]
  );

  const latestAssistantMessage = useRef<AssistantMessage | undefined>();

  const setLatestAssistantMessage = useCallback((message: AssistantMessage) => {
    latestAssistantMessage.current = message;
  }, []);

  const canRegenerateResponse = useMemo(() => {
    if (latestAssistantMessage.current) {
      const replyTo = getAssistantMessageReplyToFromId(
        latestAssistantMessage.current.id
      );

      if (!replyTo) {
        return false;
      }
      const userMessage = getUserMessageFromReplyTo(replyTo);

      if (!userMessage) {
        return false;
      }

      return true;
    }
    return false;
  }, [
    getAssistantMessageReplyToFromId,
    getUserMessageFromReplyTo,
    latestAssistantMessage,
  ]);

  const canSubmitFeedback = useMemo(
    () => Object.keys(feedback).length > 0,
    [feedback]
  );

  const updateLatestAssistantMessage = useCallback(
    (message: Partial<AssistantMessage>) => {
      if (latestAssistantMessage.current) {
        const newLatestResponse = {
          ...latestAssistantMessage.current,
          ...message,
        };
        handleUpdateMessage(newLatestResponse);
        latestAssistantMessage.current = newLatestResponse;
      } else {
        // eslint-disable-next-line no-console
        console.debug('no latest response');
      }
    },
    [handleUpdateMessage, latestAssistantMessage]
  );

  const [gettingChangesToastId, setGettingChangesToastId] = useState<
    string | undefined
  >();

  const { sendPrompt, isGeneratingChanges } = useNotebookAssistantHelper({
    notebookId,
    controller,

    updateMessage: updateLatestAssistantMessage,
    updateFeedback,
    updateFeedbackElaspedTime,
    onceDone: useCallback(() => {
      if (gettingChangesToastId) {
        updateFeedback({
          notebook: controller.children,
        });
        toast.delete(gettingChangesToastId);
      }
    }, [gettingChangesToastId, toast, updateFeedback, controller.children]),
  });

  const { newUserMessage, submitFeedback } = useChatAssistantHelper({
    addMessage: handleAddMessage,
    chatId: notebookId,
    sendPrompt,
    setGettingChangesToastId,
    setLatestAssistantMessage,
    updateLatestAssistantMessage,
  });

  const sendUserMessage = useCallback(
    async (content: string) => {
      const newMessage: Message = {
        role: 'user',
        content,
        id: nanoid(),
      };

      const updatedMessages = [...messages, newMessage];

      handleAddMessage(newMessage);
      setIsGeneratingResponse(true);

      await newUserMessage(updatedMessages, newMessage);

      setIsGeneratingResponse(false);
    },
    [handleAddMessage, messages, newUserMessage]
  );

  const regenerateResponse = useCallback(async () => {
    if (latestAssistantMessage.current) {
      const replyTo = getAssistantMessageReplyToFromId(
        latestAssistantMessage.current.id
      );

      if (!replyTo) {
        return;
      }
      const userMessage = getUserMessageFromReplyTo(replyTo);

      if (!userMessage) {
        return;
      }

      handleDeleteMessage(latestAssistantMessage.current.id);

      const updatedMessages = [...messages, userMessage];

      setIsGeneratingResponse(true);

      await newUserMessage(updatedMessages, userMessage);

      setIsGeneratingResponse(false);
    } else {
      // eslint-disable-next-line no-console
      console.debug('no latest response');
    }
  }, [
    getAssistantMessageReplyToFromId,
    getUserMessageFromReplyTo,
    handleDeleteMessage,
    messages,
    newUserMessage,
  ]);

  const activeEditor = useActiveEditor(controller);

  const insertNewValues = useCallback(
    (values: Record<string, [string, string]>) => {
      if (!activeEditor) {
        console.error('no active editor');
        return;
      }

      const nodes = [];

      const BAD_UNIT = new Set('number');

      for (const [varName, [content, _unit]] of Object.entries(values)) {
        const unit = BAD_UNIT.has(_unit.trim())
          ? ''
          : _unit.trim() === 'percent' || _unit.trim() === 'percentage'
          ? '%'
          : _unit;
        nodes.push({
          id: nanoid(),
          type: 'code_line_v2',
          children: [
            {
              id: nanoid(),
              type: 'structured_varname',
              children: [{ text: varName }],
            },
            {
              id: nanoid(),
              type: 'code_line_v2_code',
              children: [{ text: `${content} ${unit}` }],
            },
          ],
        });
      }
      insertNodes(activeEditor, nodes);

      const userMessage = getUserMessageFromReplyTo(
        latestAssistantMessage.current?.replyTo ?? ''
      );
      if (!userMessage) return;
      if (!('content' in userMessage)) return;

      /*
      sendPrompt(
        `The user has asked for the following message: '${userMessage.content}'.
        I have created the following variables:
        ${nodes.map(
          (n) =>
            `${n.children[0].children[0].text} = ${n.children[1].children[0].text}`
        )}
        Create the relevant calculations, if there are any.`
      );
      */
    },
    [activeEditor, getUserMessageFromReplyTo]
  );

  return {
    messages,
    clearChat,
    submitFeedback,
    sendUserMessage,
    regenerateResponse,
    canRegenerateResponse,
    canSubmitFeedback,
    isGeneratingResponse,
    isGeneratingChanges,
    insertNewValues,
  };
};
