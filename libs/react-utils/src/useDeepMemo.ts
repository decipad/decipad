import { dequal } from '@decipad/utils';
import { useEffect, useMemo, useState } from 'react';

export const useDeepMemo: typeof useMemo = (factory, deps) => {
  const [value, setValue] = useState(() => factory());

  useEffect(() => {
    const newValue = factory();
    if (!dequal(value, newValue)) {
      setValue(newValue);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [factory, value, ...(deps ?? [])]);

  return value;
};
