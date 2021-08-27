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
  padId: string;
  provider: string;
  blockId: string;
  externalId: string;
  externalDataSourceId?: string;
  authUrl?: string;
  creatingExternalDataSource: boolean;
  authenticating: boolean;
  authenticated: boolean;
  error?: string;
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
        const { padId, blockId, provider, externalId, error } =
          externalDataSource;
        if (
          !error && // break auth if we encountered an error
          !externalDataSource.externalDataSourceId &&
          !externalDataSource.creatingExternalDataSource
        ) {
          externalDataSource.creatingExternalDataSource = true;
          setExternalDataState([...externalDataState]);
          try {
            const { externalDataSourceId, dataUrl, authUrl } =
              // eslint-disable-next-line no-await-in-loop
              await externalData.createExternalDataSource({
                name: `${provider}:${blockId}`,
                padId,
                provider,
                externalId,
              });

            externalDataSource.authUrl = authUrl;
            externalDataSource.externalDataSourceId = externalDataSourceId;

            saveToDocState(editor, blockId, {
              'data-error': '', // remove the error if there was one
              'data-auth-url': authUrl,
              'data-external-data-source-id': externalDataSourceId,
              'data-href': dataUrl,
            });
          } catch (err) {
            externalDataSource.error = err.message;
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
    (authOptions: AuthenticateOptions): void => {
      const block = externalDataState.find(
        (b) => b.blockId === authOptions.blockId
      );
      if (block) {
        // force re-authenticating
        Object.assign(block, {
          ...authOptions,
          authenticated: false,
          authenticating: false,
          creatingExternalDataSource: false,
          error: undefined,
        });
        setExternalDataState([...externalDataState]);
      } else {
        // we're not processing this block, so let's add it to the state.
        setExternalDataState([
          ...externalDataState,
          {
            ...authOptions,
            authenticating: false,
            creatingExternalDataSource: false,
            authenticated: false,
          },
        ]);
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
