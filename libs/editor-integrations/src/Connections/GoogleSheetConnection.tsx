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
import { tryImport } from '@decipad/import';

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

type CallbackResponse =
  | {
      action: 'loaded';
    }
  | {
      action: 'picked';
      docs: Array<{ url: string }>;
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

    gsheetStore.Set({ ExternalDataId: source.id });

    //
    // We loaded the google library above.
    // However, we don't have very good types from google,
    // So we have to make our own where possible.
    //

    // @ts-ignore
    const googleLib: any = google;

    const picker = new googleLib.picker.PickerBuilder()
      .addView(googleLib.picker.ViewId.DOCS)
      .setOAuthToken(access)
      .setDeveloperKey(API_KEY)
      .setCallback(async (picked: CallbackResponse) => {
        if (picked.action !== 'picked') {
          return;
        }

        const parsedSheetUrl = gsheets.parseSourceUrl!(picked.docs[0].url);

        gsheetStore.Set({ SpreadsheetURL: parsedSheetUrl.userUrl });

        const googleSheetImport = await tryImport(
          {
            provider: 'gsheets',
            computer,
            url: new URL(picked.docs[0].url),
            proxy: new URL(
              `${window.location.origin}/api/externaldatasources/${source.id}/data`
            ),
          },
          {}
        );

        picker.setVisible(false);

        if (googleSheetImport.length !== 1) {
          throw new Error('not implemented yet. Multiple imported');
        }

        const importedResult = googleSheetImport[0];
        if (
          importedResult == null ||
          importedResult.rawResult == null ||
          importedResult.result == null
        ) {
          throw new Error('No result was imported');
        }

        const result = await materializeResult(importedResult.result);

        const jsonRawResult =
          typeof importedResult.rawResult === 'string'
            ? JSON.parse(importedResult.rawResult)
            : importedResult.rawResult;

        store.Set({
          rawResult: JSON.stringify({ body: jsonRawResult }),
          resultPreview: result,
        });
      })
      .build();
    picker.setVisible(true);
  };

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
