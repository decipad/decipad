import { useState } from 'react';

interface UseSuspenseWhileNotLoadedProps {
  loaded: boolean;
  loadedPromise: Promise<void>;
}

export const useSuspenseWhileNotLoaded = ({
  loaded,
  loadedPromise,
}: UseSuspenseWhileNotLoadedProps) => {
  // console.log('loaded', loaded);
  const [loadResolved, setLoadResolved] = useState(loaded);
  if (!loadResolved) {
    // suspend while loading notebook
    loadedPromise.then(() => {
      setLoadResolved(true);
    });
    throw loadedPromise;
  }
};
