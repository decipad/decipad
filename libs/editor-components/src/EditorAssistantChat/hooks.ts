import type { EditorController } from '@decipad/notebook-tabs';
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

export const useAssistantChat = (
  notebookId: string,
  controller: EditorController
) => {
  const [files, setFiles] = useState<File[]>([]);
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

  const messages = useMemo(() => chats[notebookId] || [], [chats, notebookId]);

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

      await newUserMessage(updatedMessages, newMessage, files);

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

      await newUserMessage(updatedMessages, userMessage, files);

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

  const addFile = useCallback(
    async (file: File) => {
      const columnHeaders = (await file.text()).split('\n')[0];

      const newMessage: Message = {
        role: 'user',
        content: `The user uploaded a new file: ${JSON.stringify({
          file_name: file.name,
          file_type: file.type,
        })}

Column headers: ${columnHeaders}`,
        id: nanoid(),
      };
      handleAddMessage(newMessage);
      setFiles((prev) => [...prev, file]);
    },
    [setFiles]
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
    files,
    addFile,
  };
};
