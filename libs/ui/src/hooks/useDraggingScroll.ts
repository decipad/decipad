import {
  DragEventHandler,
  RefObject,
  useCallback,
  useEffect,
  useRef,
} from 'react';

// How close to the top/bottom the user must be before we start scrolling;
const ELEMENT_OFFSET = 200;

// How much we times the scroll by.
const SCROLL_SCALAR = 400;

interface UseDraggingScrollReturn<T extends HTMLElement> {
  readonly onDragEnd: DragEventHandler<T>;
  readonly onDragOver: DragEventHandler<T>;
}

/**
 * Used to scroll the a container when dragging events are picked up.
 * It scrolls the container up or down depending on how close to the top/bottom you are.
 *
 * It uses window.requestAnimationFrame to provide a very smooth scrolling.
 * As well as arctan (Math.atan), to have an even smoother non-linear scroll, depending on how close
 * to the edge you are (closer you are, the faster it goes).
 *
 * @returns onDragEnd, onDragOver. Use them on the element you which to be triggered by
 * the drag events, not necessarily the same you want to scroll.
 */
export function useDraggingScroll<T extends HTMLElement>(
  scrollingElement: RefObject<T>
): UseDraggingScrollReturn<T> {
  const animationRef = useRef<ReturnType<
    typeof window.requestAnimationFrame
  > | null>(null);

  const animationSpeedRef = useRef<number>(0);

  const AnimateScroll = useCallback(() => {
    if (!scrollingElement.current) return;

    scrollingElement.current.scrollBy(0, animationSpeedRef.current);

    if (animationRef.current) {
      animationRef.current = window.requestAnimationFrame(AnimateScroll);
    }
  }, [scrollingElement]);

  useEffect(() => {
    return () => {
      if (animationRef.current) {
        window.cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  const onDragEnd = useCallback<DragEventHandler<T>>(() => {
    animationRef.current = null;
  }, []);

  const onDragOver = useCallback<DragEventHandler<T>>(
    (e) => {
      if (!scrollingElement.current) return;
      const element = scrollingElement.current;

      const top = element.offsetTop;
      const bottom = element.offsetTop + element.offsetHeight;

      if (e.clientY >= top && e.clientY <= top + ELEMENT_OFFSET) {
        animationSpeedRef.current =
          SCROLL_SCALAR * Math.atan(1 / (top - e.clientY));
        if (!animationRef.current) {
          animationRef.current = window.requestAnimationFrame(AnimateScroll);
        }
      } else if (e.clientY <= bottom && e.clientY >= bottom - ELEMENT_OFFSET) {
        animationSpeedRef.current =
          SCROLL_SCALAR * Math.atan(1 / (bottom - e.clientY));
        if (!animationRef.current) {
          animationRef.current = window.requestAnimationFrame(AnimateScroll);
        }
      } else {
        animationRef.current = null;
      }
    },
    [AnimateScroll, scrollingElement]
  );

  return {
    onDragEnd,
    onDragOver,
  };
}
