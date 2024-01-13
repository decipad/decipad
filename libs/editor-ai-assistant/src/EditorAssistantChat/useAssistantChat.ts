import { useAIChatHistory, UserMessage } from '@decipad/react-contexts';

import { nanoid } from 'nanoid';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';

import { useChatAssistantHelper } from './useChatAssistantHelper';
import { Observable } from 'rxjs';
import { useToast } from '@decipad/toast';

interface UseAssistantChatProps {
  notebookId: string;
  fileDrop$: Observable<File>;
}

export const useAssistantChat = ({
  notebookId,
  fileDrop$,
}: UseAssistantChatProps) => {
  const toast = useToast();
  const [
    chats,
    addMessage,
    deleteMessage,
    clearMessages,
    isFirstInteraction,
    startInteraction,
    addFile,
  ] = useAIChatHistory((state) => [
    state.chats,
    state.addMessage,
    state.deleteMessage,
    state.clearMessages,
    state.isFirstInteraction,
    state.startInteraction,
    state.addFile,
  ]);

  const [isGeneratingResponse, setGeneratingResponse] = useState(false);

  const currentUserMessage = useRef<UserMessage>();

  const messages = useMemo(() => chats[notebookId] || [], [chats, notebookId]);

  const clearChat = clearMessages(notebookId);
  const handleAddMessage = addMessage(notebookId);
  const handleDeleteMessage = deleteMessage(notebookId);

  const { getChatResponse, stopGenerating } = useChatAssistantHelper({
    notebookId,
  });

  const regenerateResponse = useCallback(async () => {
    if (!currentUserMessage.current) {
      return;
    }
    const replies = messages.filter(
      (message) => message.replyTo === currentUserMessage.current?.id
    );

    replies.forEach((reply) => {
      handleDeleteMessage(reply.id);
    });

    // A bit wonky
    const newMessages = messages.filter(
      (message) => !replies.find((reply) => reply.id === message.id)
    );

    setGeneratingResponse(true);
    await getChatResponse(newMessages, currentUserMessage.current);
    setGeneratingResponse(false);
  }, [getChatResponse, messages, handleDeleteMessage]);

  const sendUserMessage = useCallback(
    async (message: string) => {
      startInteraction();

      const newMessage: UserMessage = {
        type: 'user',
        content: message,
        status: 'success',
        id: nanoid(),
        timestamp: Date.now(),
      };

      handleAddMessage(newMessage);

      currentUserMessage.current = newMessage;

      const newMessages = [...messages, newMessage];

      setGeneratingResponse(true);

      await getChatResponse(newMessages, newMessage);

      setGeneratingResponse(false);
    },
    [handleAddMessage, messages, getChatResponse, startInteraction]
  );

  // file drop
  useEffect(() => {
    const subscription = fileDrop$.subscribe(async (file) => {
      // send this file over HTTP

      axios
        .post(
          `/api/pads/${notebookId}/aiattachments?filename=${encodeURIComponent(
            file.name
          )}`,
          file
        )
        .then(async (res) => {
          if (res.status !== 201) {
            throw new Error('Error uploading file');
          }
          const { fileId } = res.data;
          if (!fileId) {
            throw new Error('No file id in the response');
          }
          addFile(fileId);

          return sendUserMessage(`Uploaded file ${file.name}`);
        })
        .catch((err) => {
          toast.error(`Error uploading file: ${err.message}`);
        });
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [
    addFile,
    fileDrop$,
    getChatResponse,
    handleAddMessage,
    messages,
    notebookId,
    sendUserMessage,
    toast,
  ]);

  return {
    messages,
    clearChat,
    sendUserMessage,
    stopGenerating,
    regenerateResponse,
    isGeneratingResponse,
    isFirstInteraction,
    currentUserMessage: currentUserMessage.current,
  };
};
