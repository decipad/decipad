import { useRef } from 'react';
import { isServerSideRendering } from '@decipad/support';

interface UseSuspenseWhileNotLoadedProps {
  loaded: boolean;
  loadedPromise: Promise<void>;
}

export const useSuspenseWhileNotLoaded = ({
  loaded,
  loadedPromise,
}: UseSuspenseWhileNotLoadedProps) => {
  const loadedResolved = useRef(loaded);
  if (isServerSideRendering()) {
    if (!loadedResolved.current) {
      // suspend while loading notebook
      loadedPromise.then(() => {
        loadedResolved.current = true;
      });
      throw loadedPromise;
    }
  } else if (!loadedResolved.current) {
    loadedResolved.current = true;
  }
};
