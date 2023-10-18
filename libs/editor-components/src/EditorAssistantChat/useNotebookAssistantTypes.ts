import { TOperation } from '@udecode/plate';
import { RootDocument } from '@decipad/editor-types';

export interface NotebookAssistantReply {
  operations: TOperation[];
  summary: string;
}

export interface NotebookAssistantEventBegin {
  type: 'begin';
}

export interface NotebookAssistantEventNewDoc {
  type: 'new-doc';
  newDoc: RootDocument;
}

export interface NotebookAssistantEventOperations {
  type: 'operations';
  operations: TOperation[];
}

export interface NotebookAssistantEventSummary {
  type: 'summary';
  summary: string;
}

export interface NotebookAssistantEventProgress {
  type: 'progress';
  message: string;
}

export interface NotebookAssistantEventError {
  type: 'error';
  message: string;
  error: Error;
}

export interface NotebookAssistantEventEnd {
  type: 'end';
}

export type NotebookAssistantEvent =
  | NotebookAssistantEventBegin
  | NotebookAssistantEventNewDoc
  | NotebookAssistantEventProgress
  | NotebookAssistantEventOperations
  | NotebookAssistantEventSummary
  | NotebookAssistantEventError
  | NotebookAssistantEventEnd;
