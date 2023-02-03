import { FC, PropsWithChildren, useCallback, useState } from 'react';
import { DropTargetMonitor, useDrop } from 'react-dnd';
import { NativeTypes } from 'react-dnd-html5-backend';
import { produce } from 'immer';
import axios from 'axios';
import { css } from '@emotion/react';
import { useToast } from '@decipad/toast';
import { UploadProgressModal } from '@decipad/ui';
import { insertLiveConnection } from '@decipad/editor-components';
import { useComputer } from '@decipad/react-contexts';
import { useNotebookState } from '@decipad/notebook-state';
import { validateItemAndGetFile } from './validateItemAndGetFile';
import {
  EditorAttachmentsContext,
  defaultEditorAttachmentsContextValue,
} from './EditorAttachmentsContext';

type EditorAttachmentsHandlerProps = PropsWithChildren<{
  getAttachmentForm: (file: File) => Promise<[URL, FormData, string]>;
  onAttached: (handle: string) => Promise<{ url: URL }>;
}>;

export const EditorAttachmentsHandler: FC<EditorAttachmentsHandlerProps> = ({
  getAttachmentForm,
  onAttached,
  children,
}) => {
  const toast = useToast();
  const computer = useComputer();
  const { editor } = useNotebookState();

  const [attachments, setAttachments] = useState(
    defaultEditorAttachmentsContextValue
  );

  const onAttach = useCallback(
    async (file: File) => {
      if (!editor) {
        return;
      }
      setAttachments(
        produce(attachments, (att) => {
          att.uploading.push({
            file,
            progress: 0,
          });
        })
      );
      try {
        const [target, form, handle] = await getAttachmentForm(file);
        form.append('file', file);
        await axios.post(target.toString(), form, {
          onUploadProgress: (progressEvent) => {
            setAttachments(
              produce(attachments, (att) => {
                const desc = att.uploading.find((f) => f.file === file);
                if (desc) {
                  desc.progress =
                    progressEvent.loaded / (progressEvent.total ?? file.size);
                }
              })
            );
          },
        });
        const { url } = await onAttached(handle);

        setAttachments(
          produce(attachments, (att) => {
            const index = att.uploading.findIndex((f) => f.file === file);
            if (index >= 0) {
              att.uploading.splice(index, 1);
            }
          })
        );

        insertLiveConnection({ computer, editor, url: url.toString() });
      } catch (err) {
        console.error(err);
        toast('Error uploading file', 'error');
      }
    },
    [attachments, computer, editor, getAttachmentForm, onAttached, toast]
  );

  const [{ isOver, canDrop }, drop] = useDrop({
    accept: [NativeTypes.FILE],
    drop: (data: DataTransfer) => {
      const items = data?.items || [];
      Array.from(items).forEach(async (item) => {
        // Async fire and forget
        try {
          const file = validateItemAndGetFile(item);
          if (file instanceof File) {
            onAttach(file);
          }
        } catch (err) {
          console.warn('Did not import invalid item', item);
        }
      });
    },
    canDrop: (data: DataTransfer) => {
      const items = data?.items || [];
      return Array.from(items).some((item) => {
        try {
          if (validateItemAndGetFile(item)) {
            return true;
          }
        } catch {
          // do nothing
        }
        return false;
      });
    },
    collect: (monitor: DropTargetMonitor) => {
      return {
        isOver: monitor.isOver(),
        canDrop: monitor.canDrop(),
      };
    },
  });

  return (
    <div
      ref={drop}
      css={css({
        position: 'absolute',
        height: '100%',
        width: '100%',
        zIndex: isOver || canDrop ? 2 : undefined,
      })}
    >
      <EditorAttachmentsContext.Provider value={attachments}>
        {children}
        {attachments.uploading.length > 0 ? (
          <UploadProgressModal
            files={attachments.uploading.map((f) => ({
              name: f.file.name,
              progress: f.progress,
            }))}
          />
        ) : null}
      </EditorAttachmentsContext.Provider>
    </div>
  );
};
