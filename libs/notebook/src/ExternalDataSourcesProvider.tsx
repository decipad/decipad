import { FC, PropsWithChildren } from 'react';
import { ExternalDataSourcesContextProvider } from '@decipad/react-contexts';
import type { ExternalDataSourcesContextValue } from '@decipad/react-contexts';

interface ExternalDataSourcesProviderProps {
  notebookId: string;
  useExternalDataSources: (
    notebookId: string
  ) => ExternalDataSourcesContextValue;
}

export const ExternalDataSourcesProvider: FC<
  PropsWithChildren<ExternalDataSourcesProviderProps>
> = ({ notebookId, useExternalDataSources, children }) => {
  // const toast = useToast();
  const externalDataSources = useExternalDataSources(notebookId);

  // useEffect(() => {
  //   if (externalDataSources.error) {
  //     captureException(externalDataSources.error);
  //     toast(externalDataSources.error.message, 'error');
  //   }
  // }, [externalDataSources.error, toast]);

  // const provider: ExternalDataSourcesContextValue = useMemo(
  //   () => ({
  //     getExternalDataSources: externalDataSources.data,
  //   }),
  //   [externalDataSources.data]
  // );

  return (
    <ExternalDataSourcesContextProvider provider={externalDataSources}>
      {children}
    </ExternalDataSourcesContextProvider>
  );
};
