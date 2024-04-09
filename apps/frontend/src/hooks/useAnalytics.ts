import { getAnalytics } from '@decipad/client-events';
import { useResolved } from '@decipad/react-utils';
import { useMemo } from 'react';

export const useAnalytics = () => {
  return useResolved(useMemo(() => getAnalytics(), []));
};
