import { useMemo } from 'react';
import { useResolved } from '@decipad/react-utils';
import { getAnalytics } from './getAnalytics';

export const useAnalytics = () => {
  return useResolved(useMemo(() => getAnalytics(), []));
};
