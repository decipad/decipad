import { useNotebookWithIdState } from '@decipad/notebook-state';
import { useToast } from '@decipad/toast';
import { Button, Tooltip } from '@decipad/ui';
import { css } from '@emotion/react';
import type { FC } from 'react';
import { useCallback, useEffect, useMemo } from 'react';

const warningContainerStyles = css({
  whiteSpace: 'nowrap',
});

interface HasNotSavedRemotelyInAWhileWarningProps {
  onDownloadNotebook: () => void;
}

const HasNotSavedRemotelyInAWhileWarning: FC<
  HasNotSavedRemotelyInAWhileWarningProps
> = ({ onDownloadNotebook }) => {
  return (
    <div>
      <span css={warningContainerStyles}>
        We can't save to our servers.&nbsp;
        <Tooltip
          trigger={
            <span css={css({ textDecoration: 'underline' })}>
              What does this mean?
            </span>
          }
        >
          <p>
            This is likely a connection issue, and should fix itself. To be
            safe, you can download a local backup
          </p>
          <Button onClick={onDownloadNotebook}>Download notebook</Button>
        </Tooltip>
      </span>
    </div>
  );
};

export const useLocalBackupNotice = () => {
  const toast = useToast();
  const [editor, hasNotSavedRemotelyInAWhile] = useNotebookWithIdState(
    (s) => [s.editor, s.hasNotSavedRemotelyInAWhile] as const
  );

  const onDownloadNotebook = useCallback(() => {
    if (editor) {
      editor.download();
    }
  }, [editor]);

  const toastTitle = useMemo(
    () => (
      <HasNotSavedRemotelyInAWhileWarning
        onDownloadNotebook={onDownloadNotebook}
      />
    ),
    [onDownloadNotebook]
  );

  useEffect(() => {
    let toastId: string;
    if (!!editor && hasNotSavedRemotelyInAWhile) {
      toastId = toast(toastTitle, 'soft-warning', { autoDismiss: false });
    }

    return () => {
      if (editor) {
        toast.delete(toastId);
      }
    };
  }, [
    editor,
    hasNotSavedRemotelyInAWhile,
    toast,
    onDownloadNotebook,
    toastTitle,
  ]);
};
