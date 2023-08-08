import { DocSyncEditor } from '@decipad/docsync';
import { useToast } from '@decipad/toast';
import { FC, useEffect } from 'react';

const HasNotSavedRemotelyInAWhileWarning: FC = () => {
  return <span>We can't save to our servers</span>;
};

export const useLocalBackupNotice = (
  editor: DocSyncEditor | undefined,
  hasNotSavedRemotelyInAWhile: boolean
) => {
  const toast = useToast();
  useEffect(() => {
    console.log(
      'useLocalBackupNotice',
      !!editor && hasNotSavedRemotelyInAWhile
    );
    if (!!editor && hasNotSavedRemotelyInAWhile) {
      toast(<HasNotSavedRemotelyInAWhileWarning />, 'soft-warning', {
        id: `${editor.id}-useLocalBackupNotice`,
        autoDismiss: false,
        onDismiss: (id) => {
          console.log('DISMISS', id);
        },
      });
    }
  }, [editor, hasNotSavedRemotelyInAWhile, toast]);
};
