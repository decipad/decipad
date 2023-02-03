import { createContext } from 'react';

interface UploadingAttachment {
  file: File;
  progress: number;
}

interface EditorAttachmentsContextValue {
  uploading: Array<UploadingAttachment>;
}

export const defaultEditorAttachmentsContextValue =
  (): EditorAttachmentsContextValue => ({
    uploading: [],
  });

export const EditorAttachmentsContext =
  createContext<EditorAttachmentsContextValue>(
    defaultEditorAttachmentsContextValue()
  );
