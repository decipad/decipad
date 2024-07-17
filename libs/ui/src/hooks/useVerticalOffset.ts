import { useState, useEffect, RefObject } from 'react';

const PADDING_TOP = 120;

export const useBetterVerticalOffset = (
  blockRef: RefObject<HTMLElement>
): number => {
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    if (blockRef.current == null) {
      throw new Error('BlockRef provided cannot point to a null element');
    }

    const wrapperElement = document.getElementById("this-one-lol")!;
    const element = blockRef.current!;

    // TODO.
    // This might not work because it doesnt get me the actual height of the thing.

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
