import { Button } from '@decipad/ui';
import type { ConnectionProps } from './types';
import { useEffect, type FC, useState, useRef } from 'react';
import useDrivePicker from 'react-google-drive-picker';
import { gsheets } from 'libs/import/src/providers';
import { useComputer } from '@decipad/react-contexts';

export const GoogleSheetConnection: FC<ConnectionProps> = () => {
  const [openPicker, authResponse] = useDrivePicker();
  const computer = useComputer();

  const handleOpenPicker = () => {
    openPicker({
      clientId:
        '655557779527-87frkqfkqciaanbq80jib9csgh78e7ag.apps.googleusercontent.com',
      developerKey: '',
      viewId: 'SPREADSHEETS',
      // token: token, // pass oauth token in case you already have one
      showUploadView: false,
      showUploadFolders: false,
      supportDrives: true,
      multiselect: false,
      // customViews: customViewsArray, // custom view
      callbackFunction: async (data) => {
        if (data.action === 'cancel') {
          console.log('User clicked cancel/close button');
          return;
        }

        debugger;
      },
    });
  };

  return (
    <div>
      <Button onClick={handleOpenPicker}>Click to pick file</Button>
    </div>
  );
};
