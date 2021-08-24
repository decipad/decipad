import { useState, useEffect, useCallback } from 'react';
import { Node, Transforms } from 'slate';
import { TEditor } from '@udecode/plate';
import { useLocation } from 'react-router-dom';
import * as externalData from './external-data';

interface Identifiable {
  id: string;
}

interface ExternalDataPluginOptions {
  editor?: TEditor;
}

interface AuthenticateOptions {
  authUrl: string;
  padId: string;
  blockId: string;
  provider: string;
  externalId: string;
  externalDataSourceId?: string;
}

interface UseExternalDataPluginReturn {
  authenticate: (options: AuthenticateOptions) => void;
}

interface OneExternalDataImport {
  provider: string;
  blockId: string;
  externalId: string;
  externalDataSourceId?: string;
  authUrl?: string;
  creatingExternalDataSource: boolean;
  authenticating: boolean;
  authenticated: boolean;
}

type ExternalDataState = OneExternalDataImport[];

export const useExternalDataPlugin = ({
  editor,
}: ExternalDataPluginOptions): UseExternalDataPluginReturn => {
  const [externalDataState, setExternalDataState] = useState<ExternalDataState>(
    []
  );
  const location = useLocation();

  useEffect(() => {
    (async () => {
      for (const externalDataSource of externalDataState) {
        const { blockId, provider, externalId } = externalDataSource;
        if (
          !externalDataSource.externalDataSourceId &&
          !externalDataSource.creatingExternalDataSource
        ) {
          externalDataSource.creatingExternalDataSource = true;
          setExternalDataState([...externalDataState]);
          try {
            const { externalDataSourceId, dataUrl, authUrl } =
              // eslint-disable-next-line no-await-in-loop
              await externalData.createExternalDataSource(
                `${provider}:${blockId}`,
                provider,
                externalId
              );

            externalDataSource.externalDataSourceId = externalDataSourceId;

            saveToDocState(editor, blockId, {
              'data-error': '', // remove the error if there was one
              'data-auth-url': authUrl,
              'data-external-data-source-id': externalDataSourceId,
              'data-href': dataUrl,
            });
          } catch (err) {
            saveToDocState(editor, blockId, {
              'data-error': err.message,
            });
          } finally {
            externalDataSource.creatingExternalDataSource = false;
            setExternalDataState([...externalDataState]);
          }
        } else if (
          externalDataSource.externalDataSourceId &&
          !externalDataSource.authenticated &&
          !externalDataSource.authenticating &&
          externalDataSource.authUrl
        ) {
          externalDataSource.authenticating = true;
          externalDataState.splice(
            externalDataState.findIndex((b) => b.blockId === blockId),
            1
          );
          setExternalDataState([...externalDataState]);
          // eslint-disable-next-line no-await-in-loop
          await externalData.authenticate(
            externalDataSource.authUrl,
            location.pathname
          );
        }
      }
    })();
  }, [editor, externalDataState, location.pathname]);

  const authenticate = useCallback(
    ({
      blockId,
      provider,
      externalId,
      externalDataSourceId,
      authUrl,
    }: AuthenticateOptions): void => {
      if (blockId && provider && externalId) {
        const block = externalDataState.find((b) => b.blockId === blockId);
        if (block) {
          // force re-authenticating
          block.authenticating = false;
          setExternalDataState([...externalDataState]);
        } else {
          // we're not processing this block, so let's add it to the state.
          setExternalDataState([
            ...externalDataState,
            {
              blockId,
              provider,
              externalId,
              externalDataSourceId,
              authenticating: false,
              creatingExternalDataSource: false,
              authenticated: false,
              authUrl,
            },
          ]);
        }
      }
    },
    [externalDataState, setExternalDataState]
  );

  return {
    authenticate,
  };
};

function blockIdToBlockIndex(editor: TEditor, blockId: string): number {
  return editor.children.findIndex(
    (block) => (block as unknown as Identifiable).id === blockId
  );
}

function saveToDocState(
  editor: TEditor | undefined,
  blockId: string,
  props: Record<string, string>
) {
  if (editor) {
    const blockIndex = blockIdToBlockIndex(editor, blockId);
    Transforms.setNodes(editor, props as Partial<Node>, { at: [blockIndex] });
  }
}
