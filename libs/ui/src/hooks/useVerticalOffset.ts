import { useState, useEffect, RefObject } from 'react';
import { OVERFLOWING_EDITOR_ID } from '../constants';

const PADDING_TOP = 200;

export const useVerticalOffset = (
  blockRef: RefObject<HTMLElement>
): number => {
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    if (blockRef.current == null) {
      throw new Error('BlockRef provided cannot point to a null element');
    }

    const wrapperElement = document.getElementById(OVERFLOWING_EDITOR_ID)!;
    const element = blockRef.current!;

    const blockObserver = new ResizeObserver(() => {
      setOffset(element.offsetTop);
    });

    blockObserver.observe(wrapperElement);

    return () => {
      blockObserver.unobserve(wrapperElement);
    };
  }, [blockRef]);

  return offset + PADDING_TOP;
};
