/* eslint-disable no-console */
import { Button } from '@decipad/ui';
import type { ConnectionProps } from './types';
import { useEffect, type FC, useState } from 'react';
import { useGetExternalDataSourcesWorkspaceQuery } from '@decipad/graphql-client';
import { gsheets } from 'libs/import/src/providers';
import {
  useComputer,
  useConnectionStore,
  useGSheetConnectionStore,
} from '@decipad/react-contexts';
import { materializeResult } from '@decipad/computer';
import { parseSourceUrl, tryImport } from '@decipad/import';
import { justGsheetResult } from 'libs/import/src/providers/gsheets/importGsheet';

const CLIENT_ID =
  '27809002747-8o7a3spqcpuu1qnfnlq1n63fq7t7uvq2.apps.googleusercontent.com';
const API_KEY = 'AIzaSyA4S9o6jdNvlxK6yCE_TQdoa8Zx1bfbZKw';

const useCustomScript = (url: string, onload: () => void) => {
  useEffect(() => {
    const script = document.createElement('script');

    script.src = url;
    script.async = true;
    script.defer = true;
    script.onload = onload;

    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]);
};

export const GoogleSheetConnection: FC<ConnectionProps> = ({ workspaceId }) => {
  const [{ data: wsDatasources }] = useGetExternalDataSourcesWorkspaceQuery({
    variables: {
      workspaceId,
    },
  });

  const store = useConnectionStore();
  const gsheetStore = useGSheetConnectionStore();

  const source = wsDatasources?.getExternalDataSourcesWorkspace.at(-1);
  const [isLoaded, setIsLoaded] = useState(false);
  const computer = useComputer();

  useCustomScript('https://apis.google.com/js/api.js', () => {
    window.gapi.load('picker', () => {
      setIsLoaded(true);
    });
  });

  const selectGSheet = async () => {
    const access = source?.keys[0].access;
    if (source == null || access == null) {
      throw new Error('gr');
    }

    const picker = new google.picker.PickerBuilder()
      .addView(google.picker.ViewId.DOCS)
      .setOAuthToken(access)
      .setDeveloperKey(API_KEY)
      .setCallback(async (picked) => {
        if (picked.action !== 'picked') {
          return;
        }

        const grrr = gsheets.parseSourceUrl!(picked.docs[0].url);
        const bruh = await justGsheetResult({
          provider: 'gsheets',
          url: new URL(grrr.userUrl),
          proxy: new URL(
            `${window.location.origin}/api/externaldatasources/${source.id}/data`
          ),
          computer,
        });

        if (bruh == null) {
          throw new Error('null');
        }

        const res = await tryImport(
          {
            provider: 'gsheets',
            computer,
            url: new URL(picked.docs[0].url),
            proxy: new URL(
              `${window.location.origin}/api/externaldatasources/${source.id}/data`
            ),
            rawResult: bruh,
          },
          {}
        );

        picker.setVisible(false);

        const result = await materializeResult(res[0].result);
        console.log(result);

        store.Set({
          rawResult: 'raw result',
          resultPreview: result,
        });
      })
      .build();
    picker.setVisible(true);
  };

  // const doStuff = async () => {
  // };

  if (source == null) {
    return <>no source :(</>;
  }

  if (!isLoaded) {
    return <>Loading...</>;
  }

  return (
    <div>
      <Button onClick={selectGSheet}>Click to pick file</Button>
    </div>
  );
};
