/* eslint-disable no-console */
import { Button, MenuItem, MenuList, cssVar, p13Bold } from '@decipad/ui';
import type { ConnectionProps } from './types';
import { useEffect, type FC, useState } from 'react';
import {
  useGetExternalDataSourcesWorkspaceQuery,
  useRefreshKeyMutation,
} from '@decipad/graphql-client';
import {
  useComputer,
  useConnectionStore,
  useGSheetConnectionStore,
} from '@decipad/react-contexts';
import { materializeResult } from '@decipad/computer';
import { type ImportParams, tryImport } from '@decipad/import';
import styled from '@emotion/styled';
import { useNavigate } from 'react-router-dom';
import { workspaces } from '@decipad/routing';
import { CaretDown, CaretUp } from 'libs/ui/src/icons';
import {
  type GoogleSheetMeta,
  getGsheetMeta,
} from 'libs/import/src/providers/gsheets/importGsheet';

const API_KEY = 'AIzaSyA4S9o6jdNvlxK6yCE_TQdoa8Zx1bfbZKw';

const Styles = {
  OuterWrapper: styled.div({
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  }),

  Wrapper: styled.div({
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  }),

  Trigger: styled.div({
    display: 'flex',
    justifyContent: 'space-between',
    borderRadius: '6px',
    height: '32px',
    border: `1px solid ${cssVar('borderSubdued')}`,
    padding: '8px',
    svg: { width: '16px', height: '16px' },
  }),

  Link: styled.span({
    ':hover': {
      textDecoration: 'underline',
    },
  }),
};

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

  const [, refreshKey] = useRefreshKeyMutation();

  const store = useConnectionStore();
  const gsheetStore = useGSheetConnectionStore();

  const [isLoaded, setIsLoaded] = useState(false);
  const [open, setOpen] = useState(false);
  const [sheetUrl, setSheetUrl] = useState<string | undefined>(undefined);
  const [openRange, setOpenRange] = useState(false);
  const [sheetMeta, setSheetMeta] = useState<Array<GoogleSheetMeta>>([]);

  const computer = useComputer();

  const googleSheetConnections =
    wsDatasources?.getExternalDataSourcesWorkspace.filter(
      (c) => c.provider === 'gsheets' && c.name !== 'TEMP_CONNECTION'
    ) ?? [];

  useCustomScript('https://apis.google.com/js/api.js', () => {
    window.gapi.load('picker', () => {
      setIsLoaded(true);
    });
  });

  const nav = useNavigate();
  const navigateToIntegrations = () => {
    setTimeout(() => {
      nav(
        workspaces({})
          .workspace({ workspaceId })
          .connections({})
          .integrations({}).$
      );
    }, 0);
  };

  const externalData = googleSheetConnections.find(
    (c) => c.id === gsheetStore.ExternalDataId
  );

  const importSheet = async (sheetId: number) => {
    if (externalData == null || sheetUrl == null) {
      throw new Error('gr');
    }

    const params: ImportParams = {
      provider: 'gsheets',
      computer,
      url: new URL(sheetUrl),
      proxy: new URL(
        `${window.location.origin}/api/externaldatasources/${externalData.id}/data`
      ),
    };

    const googleSheetImport = await tryImport(params, {
      subId: sheetId ?? undefined,
    });

    const importedResult = googleSheetImport.at(0);
    if (importedResult == null || importedResult.result == null) {
      throw new Error('gr');
    }

    gsheetStore.Set({
      SpreadsheetURL: importedResult.meta?.sourceUrl?.toString(),
    });

    const result = await materializeResult(importedResult.result);

    const jsonRawResult =
      typeof importedResult.rawResult === 'string'
        ? JSON.parse(importedResult.rawResult)
        : importedResult.rawResult;

    store.Set({
      rawResult: JSON.stringify({ body: jsonRawResult }),
      resultPreview: result,
    });
  };

  const selectGSheet = async () => {
    if (externalData == null) {
      throw new Error('gr');
    }

    const externalDataKey = externalData.keys[0];
    if (externalDataKey.access == null) {
      throw new Error('gr');
    }

    if (externalDataKey.expiresAt < new Date().getTime()) {
      // TODO: probably want to refresh based on the ExternalDataKeys field.
      // So we get the correct caching.
      const refreshKeyRes = await refreshKey({ id: externalData.id });
      if (refreshKeyRes.data == null) {
        throw new Error('Could not refresh this key.');
      }
      externalDataKey.access = refreshKeyRes.data?.refreshExternalDataToken;
    }

    //
    // We loaded the google library above.
    // However, we don't have very good types from google,
    // So we have to make our own where possible.
    //

    // @ts-ignore
    const googleLib: any = google;

    const picker = new googleLib.picker.PickerBuilder()
      .addView(googleLib.picker.ViewId.SPREADSHEETS)
      .setOAuthToken(externalDataKey.access)
      .setDeveloperKey(API_KEY)
      .setCallback(async (picked: CallbackResponse) => {
        if (picked.action !== 'picked') {
          return;
        }

        const params: ImportParams = {
          provider: 'gsheets',
          computer,
          url: new URL(picked.docs[0].url),
          proxy: new URL(
            `${window.location.origin}/api/externaldatasources/${externalData.id}/data`
          ),
        };

        const meta = await getGsheetMeta(params);
        setSheetMeta(meta);
        setSheetUrl(picked.docs[0].url);
        picker.setVisible(false);
      })
      .build();
    picker.setVisible(true);
  };

  if (!isLoaded) {
    return <>Loading...</>;
  }

  return (
    <div>
      <p css={p13Bold}>Connect a Google Sheet to your notebook.</p>
      <MenuList
        root
        dropdown
        open={open}
        onChangeOpen={setOpen}
        trigger={
          <Styles.Trigger>
            {gsheetStore.ExternalDataName ?? 'Select Google Connection...'}
            {open ? <CaretUp /> : <CaretDown />}
          </Styles.Trigger>
        }
      >
        <MenuItem
          key="add-new"
          css={{ minWidth: '240px' }}
          onSelect={navigateToIntegrations}
        >
          + Add new connection
        </MenuItem>
        {googleSheetConnections.map((conn) => (
          <MenuItem
            css={{ minWidth: '240px' }}
            key={conn.id}
            onSelect={() =>
              gsheetStore.Set({
                ExternalDataId: conn.id,
                ExternalDataName: conn.name,
              })
            }
          >
            {conn.name}
          </MenuItem>
        ))}
      </MenuList>
      <MenuList
        root
        dropdown
        open={openRange}
        onChangeOpen={setOpenRange}
        trigger={
          <Styles.Trigger>
            {'Select ID'}
            {openRange ? <CaretUp /> : <CaretDown />}
          </Styles.Trigger>
        }
      >
        {sheetMeta.map((m) => (
          <MenuItem
            css={{ minWidth: '240px' }}
            key={m.sheetId}
            onSelect={() => {
              importSheet(m.sheetId);
            }}
          >
            {m.sheetName}
          </MenuItem>
        ))}
      </MenuList>
      <Button
        onClick={selectGSheet}
        disabled={gsheetStore.ExternalDataId == null}
      >
        Click to pick file
      </Button>
    </div>
  );
};
