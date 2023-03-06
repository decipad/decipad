import { useCallback, useContext } from 'react';
import type { Context } from 'react';
import { useToast } from '@decipad/toast';
import { useNavigate } from 'react-router-dom';
import { useTEditorRef } from '@decipad/editor-types';
import type { ImportElementSource } from '@decipad/editor-types';
import type {
  ExternalDataSource,
  ExternalDataSourcesContextValue,
} from '@decipad/interfaces';

interface UseLiveConnectionAuthProps {
  source?: ImportElementSource;
  beforeAuthenticate: (source: ExternalDataSource) => Promise<void>;
  context: Context<ExternalDataSourcesContextValue>;
}

interface LiveConnectionAuthResult {
  authenticate: () => void;
}

export const useLiveConnectionAuth = ({
  source,
  beforeAuthenticate,
  context,
}: UseLiveConnectionAuthProps): LiveConnectionAuthResult => {
  const externalData = useContext(context);
  const editor = useTEditorRef();

  const toast = useToast();
  const navigate = useNavigate();
  const authenticate = useCallback(async () => {
    try {
      if (!source) {
        return;
      }
      const sources = externalData.externalDataSources;
      const sourceWithKey = sources.find(
        (s) => s.provider === source && s.keys.length > 0
      );
      if (!sourceWithKey) {
        const newSource = await externalData.createExternalDataSource(
          editor.id
        );
        await beforeAuthenticate(newSource);
        navigate(newSource.authUrl);
      }
    } catch (err) {
      toast((err as Error).message, 'error');
    }
  }, [beforeAuthenticate, editor.id, externalData, navigate, source, toast]);

  return { authenticate };
};
