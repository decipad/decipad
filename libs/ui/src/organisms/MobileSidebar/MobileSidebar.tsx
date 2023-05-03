import { PropsWithChildren, useCallback, useState, useEffect } from 'react';
import { css } from '@emotion/react';
import { Overlay } from '../../atoms';
import { smallestDesktop } from '../../primitives/viewport';

export type MobileSidebarProps = PropsWithChildren<{
  readonly trigger: React.ReactNode;
}>;

export const MobileSidebar: React.FC<MobileSidebarProps> = ({
  children,
  trigger,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const { isSmallScreen, isLoading } = useTrackWindowSize();

  const toggle = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, [setIsOpen]);

  if (isLoading || !isSmallScreen) return <>{children}</>;

  return (
    <div>
      <div onClick={toggle}>{trigger}</div>
      {isOpen && (
        <div css={pageCoverStyles}>
          <div
            css={{
              minHeight: 'min-content',
              maxWidth: '272px',
              overflow: 'visible',
            }}
          >
            {children}
          </div>
          <div
            css={overlayStyles}
            children={<Overlay closeAction={toggle} />}
          />
        </div>
      )}
    </div>
  );
};

const pageCoverStyles = css({
  position: 'fixed',
  width: '100%',
  height: '100%',
  top: 0,
  left: 0,

  overflow: 'scroll',
});

const overlayStyles = css({
  position: 'fixed',
  width: '100%',
  height: '100%',
  top: 0,
  left: 0,
  zIndex: -1,

  button: {
    height: '100%',
    width: '100%',
    position: 'absolute',
  },
});

const useTrackWindowSize = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isSmallScreen, setIsSmallScreen] = useState(false);

  useEffect(() => {
    const update = () => {
      setIsLoading(false);
      setIsSmallScreen(window.innerWidth < smallestDesktop.portrait.width);
    };

    update();
    window.addEventListener('resize', update);

    return () => {
      window.removeEventListener('resize', update);
    };
  }, []);

  return { isSmallScreen, isLoading };
};
