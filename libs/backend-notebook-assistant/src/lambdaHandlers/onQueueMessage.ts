import assert from 'assert';
import { streamingNotebookAssistant } from '../notebookAssistant/notebookAssistant';
import { resourceFromRoomName } from './roomName';
import { ws } from '@architect/functions';
import type { NotebookAssistantEvent } from '../types';
import { Subscription } from 'rxjs';
import { fnQueue } from '@decipad/fnqueue';
import { updateAiUsageFromConn } from '@decipad/tables';
import { totalmem } from 'os';

export interface ChatAgentMessage {
  connectionId: string;
  room: string;
  message: string;
}

export const onQueueMessage = async (event: ChatAgentMessage) => {
  // eslint-disable-next-line no-console
  console.log('onQueueMessage', event);
  const resource = resourceFromRoomName(event.room);
  // eslint-disable-next-line no-console
  console.log('resource', resource);
  assert(resource.type === 'pads');
  const assistant = await streamingNotebookAssistant(
    resource.id,
    event.message,
    event.connectionId
  );

  return new Promise<void>((resolve) => {
    let subscription: undefined | Subscription;
    let tokensUsed = {
      total: 0,
      prompt: 0,
      completion: 0,
    };
    let aiModel = 'not a model';

    const close = () => {
      subscription?.unsubscribe();
      updateAiUsageFromConn(event.connectionId, {
        tokensUsed,
        aiModel,
        resourceType: 'users',
      });

      resolve();
    };

    const messageQueue = fnQueue();
    const sendMessage = (assistantEvent: NotebookAssistantEvent) => {
      messageQueue.push(async () => {
        try {
          await ws.send({
            id: event.connectionId,
            payload: assistantEvent,
          });
        } catch (err) {
          // ws connection is gone
          // eslint-disable-next-line no-console
          console.error(err);
          close();
        }
      });
    };

    subscription = assistant.subscribe((assistantEvent) => {
      console.log('>>>>>>>>>>>>>>>>>>> assistantEvent: ', assistantEvent);
      switch (assistantEvent.type) {
        case 'new-doc':
          // ignore this one
          break;
        case 'tokens':
          if (assistantEvent.usage) {
            const { total, prompt, completion } = tokensUsed;
            const { total_tokens, prompt_tokens, completion_tokens } =
              assistantEvent.usage;

            tokensUsed = {
              total: total + total_tokens,
              prompt: prompt + prompt_tokens,
              completion: completion + completion_tokens,
            };
            //tokensUsed += assistantEvent.usage.total_tokens;
          }
          if (!aiModel) {
            // Probably a better way to do this.
            aiModel = assistantEvent.model;
          }
          break;
        case 'error':
        case 'end':
          sendMessage(assistantEvent);
          messageQueue.flush().finally(close);
          break;
        default: {
          sendMessage(assistantEvent);
        }
      }
    });
  });
};
