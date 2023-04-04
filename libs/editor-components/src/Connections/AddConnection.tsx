import { FC } from 'react';
import { create } from 'zustand';
import * as Dialog from '@radix-ui/react-dialog';
import { DataIntegrationModel } from '@decipad/ui';

interface CreateDataStore {
  open: boolean;
  changeOpen: (v: boolean) => void;
}

export const useOpenCreateData = create<CreateDataStore>((set) => ({
  open: false,
  changeOpen: (v) => set(() => ({ open: v })),
}));

export const AddConnection: FC = () => {
  const useCreateDataModel = useOpenCreateData();

  return (
    <Dialog.Root
      open={useCreateDataModel.open}
      onOpenChange={useCreateDataModel.changeOpen}
    >
      <Dialog.Portal>
        <Dialog.Overlay
          css={{
            backgroundColor: 'rgba(22, 31, 44, 0.16);',
            position: 'fixed',
            inset: 0,
            animation: 'overlayShow 150ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        />
        <Dialog.Content
          css={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            zIndex: 9999,

            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <DataIntegrationModel />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
