import { css } from '@emotion/react';
import {
  FC,
  PropsWithChildren,
  useCallback,
  useEffect,
  useLayoutEffect,
  useState,
} from 'react';

const visibilityLimiterWrapperStyles = ({ maxHeight }: { maxHeight: number }) =>
  css({
    maxHeight: `${maxHeight}px`,
    width: 'fit-content',
    position: 'relative',
  });

const visibilityLimiterContentStyles = css({
  maxHeight: '100px',
  width: 'fit-content',
  overflowY: 'auto',
  paddingRight: '5px', // for the scroll bar
  position: 'relative',
});

const boxShadow = css({
  position: 'absolute',
  left: 0,
  zIndex: 100,
  width: 'calc(100% - 5px)',
  height: '6px',
  background: 'red',
});

const topBoxShadow = css({
  top: 0,
  background: 'linear-gradient(180deg, rgba(0, 0, 0, 0.35), transparent)',
  opacity: 0,
});

const bottomBoxShadow = css({
  bottom: 0,
  background: 'linear-gradient(0deg, rgba(0, 0, 0, 0.35), transparent)',
});

type ElementState = HTMLElement | null;

interface VisibilityLimiterProps {
  maxHeight: number;
}

export const VisibilityLimiter: FC<
  PropsWithChildren<VisibilityLimiterProps>
> = ({ maxHeight, children }) => {
  const [wrapper, setWrapper] = useState<ElementState>(null);
  const [content, setContent] = useState<ElementState>(null);
  const [topShadow, setTopShadow] = useState<ElementState>(null);
  const [bottomShadow, setBottomShadow] = useState<ElementState>(null);

  const scrollListener = useCallback(() => {
    const contentScrollHeight =
      (content?.scrollHeight || 0) - (wrapper?.offsetHeight || 0);

    const hasScrollableContent =
      (content?.scrollHeight || 0) > (wrapper?.clientHeight || 0);

    if (content) {
      const currentScroll = content.scrollTop / contentScrollHeight;
      if (topShadow) {
        topShadow.style.opacity = currentScroll.toString();
      }
      if (bottomShadow) {
        if (!hasScrollableContent) {
          bottomShadow.style.opacity = '0';
        } else {
          bottomShadow.style.opacity = (1 - currentScroll).toString();
        }
      }
    }
  }, [
    bottomShadow,
    content,
    topShadow,
    wrapper?.clientHeight,
    wrapper?.offsetHeight,
  ]);

  useLayoutEffect(scrollListener, [scrollListener]);

  useEffect(() => {
    content?.addEventListener('scroll', scrollListener);
    return () => {
      content?.removeEventListener('scroll', scrollListener);
    };
  }, [content, scrollListener]);

  return (
    <div css={visibilityLimiterWrapperStyles({ maxHeight })} ref={setWrapper}>
      <div css={[boxShadow, topBoxShadow]} ref={setTopShadow} />
      <div css={visibilityLimiterContentStyles} ref={setContent}>
        {children}
      </div>
      <div css={[boxShadow, bottomBoxShadow]} ref={setBottomShadow} />
    </div>
  );
};
