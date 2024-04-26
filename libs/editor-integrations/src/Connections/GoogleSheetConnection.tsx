/* eslint-disable no-console */
import { Button, MenuItem, MenuList, cssVar, p13Bold } from '@decipad/ui';
import type { ConnectionProps } from './types';
import {
  type FC,
  useState,
  useMemo,
  useCallback,
  useEffect,
  useRef,
} from 'react';
import {
  type ExternalDataSourceFragmentFragment,
  useGetExternalDataSourcesWorkspaceQuery,
  useRefreshKeyMutation,
  useCreateExternalDataSourceMutation,
} from '@decipad/graphql-client';
import {
  useComputer,
  useConnectionStore,
  useGSheetConnectionStore,
} from '@decipad/react-contexts';
import { materializeResult } from '@decipad/computer';
import { type ImportParams, tryImport } from '@decipad/import';
import styled from '@emotion/styled';
import { CaretDown, CaretUp } from 'libs/ui/src/icons';
import { getGsheetMeta } from 'libs/import/src/providers/gsheets/importGsheet';
import { useCustomScript } from '@decipad/react-utils';
import { nanoid } from 'nanoid';

const API_KEY = 'AIzaSyA4S9o6jdNvlxK6yCE_TQdoa8Zx1bfbZKw';

const Styles = {
  Trigger: styled.div({
    cursor: 'pointer',
    width: '100%',
    display: 'flex',
    justifyContent: 'space-between',
    borderRadius: '6px',
    height: '32px',
    border: `1px solid ${cssVar('borderSubdued')}`,
    padding: '6px',
    svg: { width: '16px', height: '16px' },
  }),
};

type CallbackResponse =
  | {
      action: 'loaded';
    }
  | {
      action: 'picked';
      docs: Array<{ url: string; name: string }>;
    };

const useGSheetConnections = (
  workspaceId: string
): Array<ExternalDataSourceFragmentFragment> => {
  const [{ data: wsDatasources }] = useGetExternalDataSourcesWorkspaceQuery({
    variables: {
      workspaceId,
    },
  });

  return useMemo(
    () =>
      wsDatasources?.getExternalDataSourcesWorkspace.filter(
        (s) => s.provider === 'gsheets' && s.name !== 'TEMP_CONNECTION'
      ) ?? [],
    [wsDatasources?.getExternalDataSourcesWorkspace]
  );
};

const SubsheetSelector: FC = () => {
  const [open, setOpen] = useState(false);

  const [subsheets, selectedSubsheet, setter] = useGSheetConnectionStore(
    (s) => [s.SpreeadsheetSubsheets, s.SelectedSubsheet, s.Set]
  );

  if (subsheets.length === 1) {
    return null;
  }

  return (
    <MenuList
      root
      dropdown
      open={open}
      onChangeOpen={setOpen}
      trigger={
        <Styles.Trigger>
          {selectedSubsheet?.sheetName ?? 'Select ID'}
          {open ? <CaretUp /> : <CaretDown />}
        </Styles.Trigger>
      }
    >
      {subsheets.map((m) => (
        <MenuItem
          css={{ minWidth: '240px' }}
          key={m.sheetId}
          onSelect={() => {
            setter({ SelectedSubsheet: m });
          }}
        >
          {m.sheetName}
        </MenuItem>
      ))}
    </MenuList>
  );
};

const SubsheetOrSelect: FC = () => {
  const [subsheets, set] = useGSheetConnectionStore((s) => [
    s.SpreeadsheetSubsheets,
    s.Set,
  ]);

  useEffect(() => {
    if (subsheets.length === 1) {
      set({ SelectedSubsheet: subsheets[0] });
    }
  }, [set, subsheets]);

  return (
    <div>
      <SubsheetSelector />
    </div>
  );
};

const ActualSheetSelector: FC<{
  externalData: ExternalDataSourceFragmentFragment;
}> = ({ externalData }) => {
  const [loaded, setLoaded] = useState(false);
  const computer = useComputer();
  const [, refreshKey] = useRefreshKeyMutation();
  const [selectedName, setter] = useGSheetConnectionStore((s) => [
    s.SelectedSheetName,
    s.Set,
  ]);

  useCustomScript('https://apis.google.com/js/api.js', () => {
    window.gapi.load('picker', () => {
      setLoaded(true);
    });
  });

  const selectGSheet = useCallback(async () => {
    const externalDataKey = externalData.keys[0];
    if (externalDataKey.access == null) {
      throw new Error('No access key was found');
    }

    if (new Date(externalDataKey.expiresAt).getTime() < new Date().getTime()) {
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

        setter({
          OriginalUrl: picked.docs[0].url,
          // SpreadsheetURL: params.
          SelectedSheetName: picked.docs[0].name,
          SpreeadsheetSubsheets: meta,
        });

        picker.setVisible(false);
      })
      .build();
    picker.setVisible(true);
  }, [computer, externalData.id, externalData.keys, refreshKey, setter]);

  if (!loaded) {
    return null;
  }

  return (
    <>
      <p css={p13Bold}>Select Spreadsheet</p>
      <div css={{ display: 'flex', gap: '6px' }}>
        <Button onClick={selectGSheet} styles={{ whiteSpace: 'nowrap' }}>
          Select Spreadsheet
        </Button>
        {selectedName != null && (
          <Styles.Trigger>{selectedName}</Styles.Trigger>
        )}
        <div css={{ width: '100%' }}>
          <SubsheetOrSelect />
        </div>
      </div>
    </>
  );
};

const SheetSelector: FC<ConnectionProps> = ({ workspaceId }) => {
  const [externalDataId] = useGSheetConnectionStore((s) => [s.ExternalDataId]);

  const conn = useGSheetConnections(workspaceId);

  const externalData = useMemo(
    () => conn.find((s) => s.id === externalDataId),
    [conn, externalDataId]
  );

  if (externalData == null) {
    return null;
  }

  return <ActualSheetSelector externalData={externalData} />;
};

function OnAuth(externalData: ExternalDataSourceFragmentFragment) {
  window.location.replace(
    `${window.location.origin}/api/externaldatasources/${externalData.id}/auth`
  );
}

const Connections: FC<ConnectionProps> = ({ workspaceId, getConnState }) => {
  const [open, setOpen] = useState(false);
  const [externalDataName, setter, stringify] = useGSheetConnectionStore(
    (s) => [s.ExternalDataName, s.Set, s.Stringify]
  );

  const conn = useGSheetConnections(workspaceId);

  const [, createDataSource] = useCreateExternalDataSourceMutation();

  async function OnConnectIntegration() {
    const res = await createDataSource({
      dataSource: {
        externalId: nanoid(),
        provider: 'gsheets',
        workspaceId,

        name: 'TEMP_CONNECTION',
      },
    });

    const externalData = res.data?.createExternalDataSource;

    if (externalData == null) {
      throw new Error('External data returned null');
    }

    const connState = getConnState();
    const gsheetState = stringify();

    const url = new URL(window.location.href);
    url.searchParams.set('connection', connState);
    url.searchParams.set('integration', gsheetState);

    window.history.pushState(null, '', url.toString());

    OnAuth(externalData);
  }

  const sizeRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState<number>(640);

  useEffect(() => {
    if (sizeRef.current == null) {
      return;
    }

    const obs = new ResizeObserver((entries) => {
      if (entries.length !== 1) {
        return;
      }

      setWidth(entries[0].contentRect.width);
    });

    obs.observe(sizeRef.current);

    return () => {
      obs.disconnect();
    };
  });

  return (
    <MenuList
      root
      dropdown
      open={open}
      onChangeOpen={setOpen}
      sideOffset={6}
      trigger={
        <Styles.Trigger ref={sizeRef}>
          {externalDataName ?? 'Select Google Connection'}
          {open ? <CaretUp /> : <CaretDown />}
        </Styles.Trigger>
      }
    >
      <MenuItem
        key="add-new"
        css={{ minWidth: width, marginTop: '6px' }}
        onSelect={OnConnectIntegration}
      >
        + Add new connection
      </MenuItem>
      {conn.map((c) => (
        <MenuItem
          css={{ minWidth: width }}
          key={c.id}
          onSelect={() =>
            setter({
              ExternalDataId: c.id,
              ExternalDataName: c.name,
            })
          }
        >
          {c.name}
        </MenuItem>
      ))}
    </MenuList>
  );
};

export const GoogleSheetConnection: FC<ConnectionProps> = (props) => {
  const setter = useConnectionStore((s) => s.Set);
  const [selectedSubsheet, externalDataId, originalUrl, gsheetSetter] =
    useGSheetConnectionStore((s) => [
      s.SelectedSubsheet,
      s.ExternalDataId,
      s.OriginalUrl,
      s.Set,
    ]);

  const computer = useComputer();

  useEffect(() => {
    if (selectedSubsheet == null) {
      return;
    }

    async function importResult() {
      if (externalDataId == null || originalUrl == null) {
        throw new Error('Bruh i cannot be null here');
      }

      const params: ImportParams = {
        provider: 'gsheets',
        computer,
        url: new URL(originalUrl),
        proxy: new URL(
          `${window.location.origin}/api/externaldatasources/${externalDataId}/data`
        ),
      };

      const res = await tryImport(params, { subId: selectedSubsheet?.sheetId });

      const mRes = await materializeResult(res[0].result!);
      const rawResult = JSON.stringify({
        body:
          typeof res[0].rawResult === 'string'
            ? JSON.parse(res[0].rawResult)
            : res[0].rawResult,
      });

      setter({ rawResult, resultPreview: mRes });
      gsheetSetter({ SpreadsheetURL: res[0].meta?.sourceUrl?.toString() });
    }

    importResult();
  }, [
    computer,
    externalDataId,
    gsheetSetter,
    originalUrl,
    selectedSubsheet,
    setter,
  ]);

  return (
    <div
      css={{
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
      }}
    >
      <p css={p13Bold}>Connect a Google Sheet to your notebook</p>
      <Connections {...props} />
      <SheetSelector {...props} />
    </div>
  );
};
