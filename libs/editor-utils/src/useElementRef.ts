import { MyElement } from '@decipad/editor-types';
import { useRef, useEffect, MutableRefObject } from 'react';

export const useElementRef = <T extends MyElement>(
  element: T
): MutableRefObject<T> => {
  const ref = useRef(element);

  useEffect(() => {
    if (element !== ref.current) {
      ref.current = element;
    }
  }, [element]);

  return ref;
};
