import { MyPlatePlugin } from '@decipad/editor-types';
import { canDropFile } from '@decipad/editor-attachments';

export const createAttachmentPlugin = (): MyPlatePlugin => ({
  key: 'attachment',
  handlers: {
    onDragOver: () => (event) => {
      canDropFile(event.dataTransfer);
    },
  },
});
