import { createImagePlugin as _createImagePlugin } from '@udecode/plate-common';

export const createImagePlugin = () =>
  _createImagePlugin({
    options: {
      disableUploadInsert: true,
    },
  });
