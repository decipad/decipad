import { useState, useEffect, useCallback } from 'react';
import { Node, Transforms } from 'slate';
import { TEditor } from '@udecode/plate';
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
}

interface UseExternalDataPluginReturn {
  authenticate: (options: AuthenticateOptions) => void;
}

interface OneExternalDataImport {
  padId: string;
  blockId: string;
  provider: string;
  externalId: string;
  authenticating: boolean;
  authenticated: boolean;
  error?: string;
  externalDataSourceId?: string;
}

type ExternalDataState = OneExternalDataImport[];

export const useExternalDataPlugin = ({
  editor,
}: ExternalDataPluginOptions): UseExternalDataPluginReturn => {
  const [externalDataState, setExternalDataState] = useState<ExternalDataState>(
    []
  );

  useEffect(() => {
    (async () => {
      for (const externalDataSource of externalDataState) {
        if (
          !externalDataSource.externalDataSourceId &&
          !externalDataSource.authenticating
        ) {
          externalDataSource.authenticating = true;
          setExternalDataState(externalDataState);
          const { blockId, provider, externalId } = externalDataSource;
          try {
            const { externalDataSourceId, dataUrl, authUrl } =
              // eslint-disable-next-line no-await-in-loop
              await externalData.createExternalDataSource(
                `${provider}:${blockId}`,
                provider,
                externalId
              );

            saveToDocState(editor, blockId, {
              'data-error': '', // remove the error if there was one
              'data-auth-url': authUrl,
              'data-external-data-source-id': externalDataSourceId,
              'data-href': dataUrl,
            } as Partial<Node>);

            externalDataSource.authenticating = false;
            setExternalDataState(externalDataState);
          } catch (err) {
            saveToDocState(editor, blockId, {
              'data-error': err.message,
            } as Partial<Node>);
            externalDataSource.authenticating = false;
            setExternalDataState(externalDataState);
          }
        }
      }
    })();
  }, [editor, externalDataState]);

  const authenticate = useCallback(
    ({ padId, blockId, provider, externalId }: AuthenticateOptions): void => {
      setExternalDataState([
        ...externalDataState,
        {
          padId,
          blockId,
          provider,
          externalId,
          authenticating: false,
          authenticated: false,
        },
      ]);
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
  props: Partial<Node>
) {
  if (editor) {
    const blockIndex = blockIdToBlockIndex(editor, blockId);
    Transforms.setNodes(editor, props, { at: [blockIndex] });
  }
}
