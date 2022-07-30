import { MutableRefObject, useCallback } from 'react';
import autoAnimate, { AutoAnimateOptions } from '@formkit/auto-animate';

interface AutoAnimateValue {
  onRefChange: (ref: MutableRefObject<HTMLElement | undefined>) => void;
}

function useAutoAnimate(options?: AutoAnimateOptions): AutoAnimateValue {
  const onRefChange = useCallback(
    (ref: MutableRefObject<HTMLElement | undefined>) => {
      if (ref.current instanceof HTMLElement) autoAnimate(ref.current, options);
    },
    [options]
  );

  return { onRefChange };
}

export { useAutoAnimate };
