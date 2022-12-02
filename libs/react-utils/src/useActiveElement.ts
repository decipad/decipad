import { useCallback, useRef, useState } from 'react';
import { useWindowListener } from './event-listener';

export function useActiveElement(initialValue: boolean) {
  const [isActive, setIsActive] = useState(initialValue);
  const ref = useRef<HTMLElement>(null);

  const checkIsActive = useCallback((e: MouseEvent) => {
    setIsActive(ref.current && ref.current.contains(e.target));
  }, []);

  useWindowListener('mousedown', checkIsActive);

  return { ref, isActive, setIsActive };
}
