import { useEffect } from 'react';
import { useIntegrationContext } from '.';

interface IntegrationOptionActions {
  onRefresh: () => void;
  onShowSource: () => void;
}

export function useIntegrationOptions({
  onRefresh,
  onShowSource,
}: IntegrationOptionActions): void {
  const observable = useIntegrationContext();
  useEffect(() => {
    const sub = observable?.subscribe((action) => {
      switch (action) {
        case 'refresh':
          onRefresh();
          break;
        case 'show-source': {
          onShowSource();
          break;
        }
      }
    });
    return () => {
      sub?.unsubscribe();
    };
  }, [observable, onRefresh, onShowSource]);
}
