import { ExternalDataSourcesContextValue } from '@decipad/react-contexts';
import { useToast } from '@decipad/toast';
import { captureException } from '@sentry/browser';
import { useGetExternalDataSourcesQuery } from 'apps/frontend/src/graphql';
import { useEffect } from 'react';

export const useExternalDataSources = (
  notebookId: string
): ExternalDataSourcesContextValue => {
  const toast = useToast();
  const [externalDataSources] = useGetExternalDataSourcesQuery({
    variables: { notebookId },
  });

  useEffect(() => {
    if (externalDataSources.error) {
      console.error(externalDataSources.error);
      captureException(externalDataSources.error);
      toast(externalDataSources.error.message, 'error');
    }
  }, []);

  return {
    externalDataSources:
      externalDataSources.data?.getExternalDataSources.items ?? [],
  };
};
