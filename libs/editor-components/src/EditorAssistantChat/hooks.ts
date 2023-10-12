import {
  GetSuggestedNotebookChangesDocument,
  GetSuggestedNotebookChangesQuery,
} from '@decipad/graphql-client';
import { EditorController } from '@decipad/notebook-tabs';
import { Message, useAIChatHistory } from '@decipad/react-contexts';
import { useToast } from '@decipad/toast';
import { TOperation } from '@udecode/plate';
import { nanoid } from 'nanoid';
import { useCallback, useMemo, useState } from 'react';
import { useClient } from 'urql';

export const useAssistantChat = (
  notebookId: string,
  controller: EditorController
) => {
  const [chats, addMessage, deleteMessage, updateMessage] = useAIChatHistory(
    (state) => [
      state.chats,
      state.addMessage,
      state.deleteMessage,
      state.updateMessage,
    ]
  );

  const messages = useMemo(() => chats[notebookId] || [], [chats, notebookId]);

  const handleAddMessage = addMessage(notebookId);
  const handleUpdateMessage = updateMessage(notebookId);
  const handleDeleteMessage = deleteMessage(notebookId);

  const client = useClient();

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

  const getAssistantChanges = useCallback(
    async (prompt: string) => {
      const res = await client.executeQuery<GetSuggestedNotebookChangesQuery>({
        query: GetSuggestedNotebookChangesDocument,
        key: Math.random(),
        variables: {
          notebookId,
          prompt,
        },
      });

      const operations = res.data?.suggestNotebookChanges?.operations;
      const summary = res.data?.suggestNotebookChanges?.summary;

      console.log('operations', operations);
      console.log('summary', summary);
      return { operations, summary };
    },
    [client, notebookId]
  );

  const applyChanges = useCallback(
    (operations: TOperation[], summary: string) => {
      const toastId = toast.info('Applying changes...', { autoDismiss: false });

      // Disable normalizer
      if (operations.length > 0) {
        controller.WithoutNormalizing(() => {
          for (const op of operations) {
            try {
              // We apply the changes as if they are "remote".
              // So we need this to avoid a cycle.
              (op as any).IS_LOCAL_SYNTHETIC = true;
              controller.apply(op as TOperation);
            } catch (err) {
              toast.error('Error applying changes');
              console.error('error applying: ', op, err);
              throw err;
            }
          }
        });
      }
      toast.delete(toastId);
      handleAddMessage({
        id: nanoid(),
        role: 'notebook',
        content: summary,
      });
    },
    [controller, handleAddMessage, toast]
  );

  // TODO: Refactor refactor refactor
  const getAssistantResponse = async (
    chatId: string,
    updatedMessages: Message[],
    userMessage: Message
  ) => {
    const newResponse: Message = {
      content: 'Generating response...',
      role: 'assistant',
      type: 'pending',
      id: nanoid(),
      replyTo: userMessage.id,
    };
    handleAddMessage(newResponse);
    try {
      const response = await fetch(`/api/ai/chat/${chatId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(
          updatedMessages.map((message) => {
            const {
              id: _id,
              replyTo: _replyTo,
              type: _type,
              ...rest
            } = message;
            // ! Super dumb, remove later
            rest.role = rest.role === 'notebook' ? 'assistant' : rest.role;
            return rest;
          })
        ),
      });

      const result = await response.json();

      // TODO: remove this when we have a proper error handling
      if (result.name === 'Error') {
        throw new Error(result.message);
      }

      handleUpdateMessage({
        ...newResponse,
        content: result.content,
        type: 'success',
      });

      const toastId = toast.info('Getting changes...', { autoDismiss: false });

      const { operations, summary } = await getAssistantChanges(
        userMessage.content
      );

      toast.delete(toastId);

      if (operations) {
        applyChanges(
          operations as TOperation[],
          summary || 'No summary available'
        );
      }
    } catch (error) {
      console.error(error);
      handleUpdateMessage({
        ...newResponse,
        content: 'Error generating response',
        type: 'error',
      });
      toast.error(
        "Couldn't get response from AI assistant. Please try again later."
      );
    }
  };

  const sendUserMessage = async (content: string) => {
    const newMessage: Message = {
      role: 'user',
      content,
      id: nanoid(),
    };

    const updatedMessages = [...messages, newMessage];

    handleAddMessage(newMessage);
    setIsGeneratingResponse(true);

    await getAssistantResponse(notebookId, updatedMessages, newMessage);

    setIsGeneratingResponse(false);
  };

  const regenerateResponse = async (id: string) => {
    const replyTo = getAssistantMessageReplyToFromId(id);

    if (!replyTo) {
      return;
    }
    const userMessage = getUserMessageFromReplyTo(replyTo);

    if (!userMessage) {
      return;
    }

    handleDeleteMessage(id);

    const updatedMessages = [...messages, userMessage];

    setIsGeneratingResponse(true);

    await getAssistantResponse(notebookId, updatedMessages, userMessage);

    setIsGeneratingResponse(false);
  };

  // UNUSED FOR NOW
  // const makeChanges = useCallback(
  //   async (messageId: string) => {
  //     const msg = messages.find((m) => m.id === messageId);
  //     if (msg == null) {
  //       throw new Error('Should always be able to find the message');
  //     }

  //     if (msg.replyTo == null) {
  //       throw new Error('Message is not replying to anything');
  //     }
  //     const userMessage = getUserMessageFromReplyTo(msg.replyTo)!;
  //     if (userMessage.content == null || userMessage.content?.length === 0) {
  //       throw new Error('The content is empty');
  //     }

  //     const { operations } = await getAssistantChanges(userMessage.content);
  //     if (operations && operations.length > 0) {
  //       // Disable normalizer
  //       controller.WithoutNormalizing(() => {
  //         for (const op of operations) {
  //           try {
  //             // We apply the changes as if they are "remote".
  //             // So we need this to avoid a cycle.
  //             (op as any).IS_LOCAL_SYNTHETIC = true;
  //             controller.apply(op as TOperation);
  //           } catch (err) {
  //             toast.error('Error applying changes');
  //             console.error('error applying: ', op, err);
  //             throw err;
  //           }
  //         }
  //       });
  //     }
  //   },
  //   [
  //     controller,
  //     getAssistantChanges,
  //     getUserMessageFromReplyTo,
  //     messages,
  //     toast,
  //   ]
  // );

  return {
    messages,
    sendUserMessage,
    regenerateResponse,
    isGeneratingResponse,
  };
};
