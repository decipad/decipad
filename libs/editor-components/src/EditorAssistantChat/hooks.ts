import { useActiveEditor, type EditorController } from '@decipad/notebook-tabs';
import {
  type Message,
  useAIChatHistory,
  AssistantMessage,
} from '@decipad/react-contexts';
import { useToast } from '@decipad/toast';

import { nanoid } from 'nanoid';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNotebookAssistantHelper } from './useNotebookAssistantHelper';
import { useChatAssistantHelper } from './useChatAssistantHelper';
import { insertNodes, insertText } from '@udecode/plate';
import {
  DisplayElement,
  ELEMENT_CODE_LINE_V2,
  ELEMENT_VARIABLE_DEF,
  VariableSliderElement,
} from '@decipad/editor-types';

function setListValues(
  content: string,
  values: Record<string, [string, string]>
): string {
  if (content.indexOf('<ol>') === -1) throw new Error('should find <ol>');
  const list = content.slice(
    content.indexOf('<ol>'),
    content.indexOf('</ol>') + '</ol>'.length
  );
  const parser = new DOMParser();
  const x = parser.parseFromString(list, 'text/html');
  const lists = x.querySelectorAll('li');
  if (lists.length !== Object.keys(values).length)
    throw new Error('should match length');

  const entries = Object.entries(values);

  for (let i = 0; i < lists.length; i++) {
    const v = entries.find(
      ([k]) => lists[i].getAttribute('variableName')! === k
    );
    if (!v) throw new Error('should always find');
    lists[i].value = Number(v[1][0]);
  }

  const completeLists = Array.from(lists.values())
    .map(
      (l) =>
        `<li value="${l.value}" unit="${l.getAttribute(
          'unit'
        )!}" variableName="${l.getAttribute('variableName')!}">${
          l.innerText
        }</li>`
    )
    .join('\n');
  return `<ol>${completeLists}</ol>`;
}

function getCalculations(content: string): Record<string, string> | undefined {
  if (content.indexOf('<figure>') === -1) return undefined;
  const list = content.slice(
    content.indexOf('<figure>'),
    content.indexOf('</figure>') + '</figure>'.length
  );
  const parser = new DOMParser();
  const x = parser.parseFromString(list, 'text/html');
  const paragraphs = x.querySelectorAll('p');

  const calcs: Record<string, string> = {};
  for (const p of paragraphs) {
    const varName = p.getAttribute('variableName');
    if (varName) {
      calcs[varName] = p.innerHTML;
    }
  }

  return calcs;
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
    (id: string, values: Record<string, [string, string]>) => {
      if (!activeEditor) {
        console.error('no active editor');
        return;
      }

      const nodes = [];

      for (const [varName, [content, _unit]] of Object.entries(values)) {
        const BAD_UNIT = new Set(['number']);
        const unit = BAD_UNIT.has(_unit.trim())
          ? ''
          : _unit.trim() === 'percent' || _unit.trim() === 'percentage'
          ? '%'
          : _unit;

        // Check it exists in the editor.
        const sliderIndex = activeEditor.children.findIndex(
          (c) =>
            c.type === ELEMENT_VARIABLE_DEF &&
            c.variant === 'slider' &&
            c.children[0].children[0].text === varName
        );
        if (sliderIndex !== -1 && activeEditor) {
          insertText(activeEditor, `${content} ${unit}`, {
            at: [sliderIndex, 1],
          });
          continue;
        }

        const sliderId = nanoid();

        nodes.push({
          id: sliderId,
          type: 'def',
          variant: 'slider',
          children: [
            {
              id: nanoid(),
              type: 'caption',
              children: [{ text: varName }],
              icon: 'Deci',
              color: 'Catskill',
            },
            {
              id: nanoid(),
              type: 'exp',
              children: [{ text: `${content} ${unit}` }],
            },
            {
              id: nanoid(),
              type: 'slider',
              min: Math.round(Math.max(0, Number(content) / 10)).toString(),
              max: Math.round(Math.max(100, Number(content) * 10)).toString(),
              step: Math.round(Math.max(1, Number(content) / 100)).toString(),
              value: '',
              children: [{ text: '' }],
            },
          ],
        } satisfies VariableSliderElement);
      }

      const message = messages.find((m) => m.id === id);
      if (!message || !('content' in message))
        throw new Error('Must find message');

      const calculations = getCalculations(message.content);
      const displayWidgets = [];
      if (calculations) {
        for (const [varName, content] of Object.entries(calculations)) {
          // Check it exists in the editor.
          const codelineIndex = activeEditor.children.findIndex(
            (c) =>
              c.type === ELEMENT_CODE_LINE_V2 &&
              c.children[0].children[0].text === varName
          );
          if (codelineIndex !== -1 && activeEditor) {
            insertText(activeEditor, content, {
              at: [codelineIndex, 1],
            });
            continue;
          }

          const calcId = nanoid();
          nodes.push({
            id: calcId,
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
                children: [{ text: content }],
              },
            ],
          });

          displayWidgets.push({
            id: nanoid(),
            type: 'display',
            blockId: calcId,
            children: [{ text: '' }],
          } satisfies DisplayElement);
        }
      }

      /*
      const newMessage = {
        ...message,
        content: `${message.content}\n${newContent}`,
      };

      handleUpdateMessage(newMessage);
      */

      insertNodes(activeEditor, [...nodes, ...displayWidgets], {
        at: [activeEditor.children.length],
      });
      /*
      const userMessage = getUserMessageFromReplyTo(
        latestAssistantMessage.current?.replyTo ?? ''
      );
      if (!userMessage) return;
      if (!('content' in userMessage)) return;
      */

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
    [activeEditor, handleUpdateMessage, messages]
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
