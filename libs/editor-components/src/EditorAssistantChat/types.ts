import { MessageCreateParams } from 'openai/resources/beta/threads/messages/messages';
import { RunSubmitToolOutputsParams } from 'openai/resources/beta/threads/runs/runs';

// This is used when we receive simple new message from the user
export type MessagePayload = {
  message: MessageCreateParams;
  outputs?: never;
  threadId?: string;
  runId?: never;
};

// This is when client submits the outputs from the notebook API calls
export type OutputsPayload = {
  message?: never;
  outputs: RunSubmitToolOutputsParams;
  threadId: string;
  runId: string;
};

export type RequestPayload = MessagePayload | OutputsPayload;

export interface AgentResponse {
  content: string;
}

export type AIMode = 'ask' | 'create';
