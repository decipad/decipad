import { useState, useEffect } from 'react';
import { nanoid } from 'nanoid';
import { Transforms } from 'slate';
import { TEditor } from '@udecode/plate';
import { useToasts } from 'react-toast-notifications';
import camelcase from 'camelcase';
import slug from 'slug';
import { ELEMENT_IMPORT_DATA } from '@decipad/ui';
import { fnQueue } from '@decipad/fnqueue';
import { useAttachFile } from './hooks/useAttachFile';

export interface UploadState {
  filename?: string;
  error?: string;
  loading: boolean;
  uploading: boolean;
  uploaded: boolean;
  attaching: boolean;
  attached: boolean;
}

export interface UploadDataOptions {
  file: File;
  padId: string;
}

interface UploadDataPluginOptions {
  editor: TEditor | undefined;
}

interface UseUploadDataPluginReturn {
  uploadState: UploadState;
  startUpload: (options: UploadDataOptions) => void;
}

export const useUploadDataPlugin = ({
  editor,
}: UploadDataPluginOptions): UseUploadDataPluginReturn => {
  const q = fnQueue();
  const [uploadState, setUploadState] = useState<UploadState>({
    loading: false,
    uploading: false,
    uploaded: false,
    attaching: false,
    attached: false,
  });

  const startUpload = (options: UploadDataOptions) => {
    q.push(() => DoUpload(options));
  };

  function DoUpload({ file, padId }: UploadDataOptions): Promise<void> {
    let resolve: (() => void) | undefined;
    let reject: ((err: Error) => void) | undefined;
    const p = new Promise<void>((_resolve, _reject) => {
      resolve = _resolve;
      reject = _reject;
    });

    const { addToast } = useToasts();
    const { error, loading, uploading, uploaded, attaching, attached, url } =
      useAttachFile(file, padId);

    setUploadState({
      error: error?.message,
      loading,
      uploading,
      uploaded,
      attaching,
      attached,
    });

    useEffect(() => {
      if (error) {
        if (reject) {
          reject(error);
        }
      }
      if (url && editor) {
        insertFileInDoc(editor, {
          url,
          fileName: file.name,
          fileType: file.type,
        });
        addToast(`File ${file.name} successfully imported`, {
          appearance: 'success',
        });
        if (resolve) {
          resolve();
        }
      }
    }, [file, padId, url, addToast, error, reject, resolve]);

    return p;
  }

  return {
    uploadState,
    startUpload,
  };
};

function insertFileInDoc(
  editor: TEditor,
  {
    url,
    fileName,
    fileType,
  }: { url: string; fileName: string; fileType: string }
) {
  const block = {
    id: nanoid(),
    type: ELEMENT_IMPORT_DATA,
    'data-varname': varNamify(fileName),
    'data-href': url,
    'data-contenttype': fileType,
    children: [
      {
        text: '', // empty text node
      },
    ],
  };
  Transforms.insertNodes(editor, [block]);
  Transforms.move(editor);
}

function varNamify(fileName: string): string {
  return camelcase(slug(fileName), {
    pascalCase: true,
    preserveConsecutiveUppercase: true,
  });
}
