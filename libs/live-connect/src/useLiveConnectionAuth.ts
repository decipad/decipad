import { useCallback, useContext } from 'react';
import type { Context } from 'react';
import { useToast } from '@decipad/toast';
import { useTEditorRef } from '@decipad/editor-types';
import type { ImportElementSource } from '@decipad/editor-types';
import type {
  ExternalDataSource,
  ExternalDataSourcesContextValue,
} from '@decipad/interfaces';

interface UseLiveConnectionAuthProps {
  source?: ImportElementSource;
  externalId: string;
  beforeAuthenticate: (source: ExternalDataSource) => Promise<void>;
  context: Context<ExternalDataSourcesContextValue>;
}

interface LiveConnectionAuthResult {
  authenticate: () => void;
}

export const useLiveConnectionAuth = ({
  source,
  externalId,
  beforeAuthenticate,
  context,
}: UseLiveConnectionAuthProps): LiveConnectionAuthResult => {
  const { externalDataSources, createExternalDataSource } = useContext(context);
  const editor = useTEditorRef();

  const toast = useToast();
  const authenticate = useCallback(async () => {
    try {
      if (!source) {
        return;
      }
      const sources = externalDataSources;
      const sourceWithKey = sources.find(
        (s) => s.provider === source && s.keys.length > 0
      );
      if (!sourceWithKey) {
        const newSource = await createExternalDataSource({
          name: `${source} for notebook ${editor.id}`,
          padId: editor.id,
          provider: source,
          externalId,
        });
        await beforeAuthenticate(newSource);
        window.location.replace(new URL(newSource.authUrl));
      }
    } catch (err) {
      toast((err as Error).message, 'error');
    }
  }, [
    beforeAuthenticate,
    createExternalDataSource,
    editor.id,
    externalDataSources,
    externalId,
    source,
    toast,
  ]);

  return { authenticate };
};
