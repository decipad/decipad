import { Button } from '@decipad/ui';
import type { ConnectionProps } from './types';
import type { FC } from 'react';
import useDrivePicker from 'react-google-drive-picker';
import { useGetExternalDataSourcesWorkspaceQuery } from '@decipad/graphql-client';

export const GoogleSheetConnection: FC<ConnectionProps> = ({ workspaceId }) => {
  const [openPicker] = useDrivePicker();

  const [{ data: wsDatasources }] = useGetExternalDataSourcesWorkspaceQuery({
    variables: {
      workspaceId,
    },
  });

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
        if (data.action === 'cancel' || data.docs.length === 0) {
          return;
        }

        const source = wsDatasources?.getExternalDataSourcesWorkspace.find(
          (s) => s.provider === 'gsheets'
        );
        if (source == null) {
          return;
        }

        debugger;

        const req = await fetch(
          `${window.location.origin}/api/externaldatasources/${source.id}/data?url=${data.docs[0].url}`
        );

        const res = await req.json();
      },
    });
  };

  return (
    <div>
      <Button onClick={handleOpenPicker}>Click to pick file</Button>
    </div>
  );
};
