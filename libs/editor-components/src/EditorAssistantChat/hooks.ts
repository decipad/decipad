import { useActiveEditor, type EditorController } from '@decipad/notebook-tabs';
import {
  type Message,
  useAIChatHistory,
  AssistantMessage,
  InteractiveAssistantMessage,
} from '@decipad/react-contexts';
import { useToast } from '@decipad/toast';

import { nanoid } from 'nanoid';
import { useCallback, useMemo, useRef, useState } from 'react';
import { useNotebookAssistantHelper } from './useNotebookAssistantHelper';
import { useChatAssistantHelper } from './useChatAssistantHelper';
import { insertNodes } from '@udecode/plate';

function parseList(content: string): InteractiveAssistantMessage['userInputs'] {
  const map: InteractiveAssistantMessage['userInputs'] = new Map();
  if (content.indexOf('<ol>') !== -1) {
    const list = content.slice(
      content.indexOf('<ol>'),
      content.indexOf('</ol>') + '</ol>'.length
    );
    const parser = new DOMParser();
    const x = parser.parseFromString(list, 'text/html');
    const lists = x.querySelectorAll('li');
    if (lists) {
      for (const l of lists) {
        const unit = l.getAttribute('unit')!;
        const isInteractive = Boolean(l.getAttribute('isInteractive'));
        const variableName = l.getAttribute('variableName')!;
        const value = l.getAttribute('value');
        map.set(variableName, {
          unit,
          isInteractive,
          value,
        });
      }
    }
  }

  return map;
}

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

  const messages = useMemo(() => {
    const c = chats[notebookId];
    if (!c) return [];

    return c.map((message) => {
      if (message.role === 'user') return message;
      const content: string = message.content ?? '';
      const map = parseList(content);
      if (map.size === 0) return message;
      return {
        ...message,
        userInputs: map,
      };
    });
  }, [chats, notebookId]);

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
        const content: string = message.content;
        const map = parseList(content);
        if (map.size > 0) {
          message.userInputs = map;
        }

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
        const unit = BAD_UNIT.has(_unit.trim()) ? '' : _unit;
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
    },
    [activeEditor]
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
