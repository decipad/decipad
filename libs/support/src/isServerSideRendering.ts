/* eslint-disable no-underscore-dangle */
type WindowWithSSR = typeof window & {
  __DECI_IS_SSR__?: boolean;
};

export const isServerSideRendering = (): boolean => {
  return !!(
    !('window' in global) || (global.window as WindowWithSSR).__DECI_IS_SSR__
  );
};
