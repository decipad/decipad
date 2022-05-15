import { useEffect, useState } from 'react';
import type { ValueLocation, AutocompleteName } from '@decipad/computer';
import { useComputer } from '@decipad/react-contexts';

export const useNamesDefinedBefore = (
  location: ValueLocation,
  stopIfNotFound = true
): AutocompleteName[] => {
  const [names, setNames] = useState<AutocompleteName[]>([]);
  const computer = useComputer();

  useEffect(() => {
    const subscription = computer
      .getNamesDefinedBefore$(location, stopIfNotFound)
      .subscribe(setNames);

    return () => {
      subscription.unsubscribe();
    };
  }, [computer, location, stopIfNotFound]);

  return names;
};
