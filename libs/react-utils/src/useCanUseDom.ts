/* eslint-disable no-underscore-dangle */
import { useMemo } from 'react';

type WindowWithSSR = typeof window & {
  __DECI_IS_SSR__?: boolean;
};

export const useCanUseDom = () => {
  return useMemo(
    () =>
      !!(
        typeof window !== 'undefined' &&
        !(window as WindowWithSSR).__DECI_IS_SSR__ &&
        window.document &&
        window.document.createElement
      ),
    []
  );
};
