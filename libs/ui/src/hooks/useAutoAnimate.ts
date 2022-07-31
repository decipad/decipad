import { useRef, useEffect } from 'react';
import autoAnimate, { AutoAnimateOptions } from '@formkit/auto-animate';

/**
 * AutoAnimate hook for adding dead-simple transitions and animations to react.
 * @param options - Auto animate options or a plugin
 * @returns
 */
export function useAutoAnimate<T extends HTMLElement>(
  options?: AutoAnimateOptions
) {
  const element = useRef<T>(null);
  useEffect(() => {
    if (element.current instanceof HTMLElement)
      autoAnimate(element.current, options);
  }, [element, options]);
  return [element];
}
