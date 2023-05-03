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
  const { isSmallScreen } = useTrackWindowSize();

  const toggle = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, [setIsOpen]);

  if (!isSmallScreen) return <>{children}</>;

  return (
    <div onClick={toggle}>
      {trigger}
      {isOpen && (
        <div css={pageCoverStyles}>
          {children}
          <div css={overlayStyles} children={<Overlay />} />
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

  display: 'grid',
  gridTemplate: '100% / 100%',
  overflow: 'scroll',
});

const overlayStyles = css({
  position: 'fixed',
  width: '100%',
  height: '100%',
  zIndex: -1,

  button: {
    height: '100%',
    width: '100%',
    position: 'absolute',
  },
});

const useTrackWindowSize = () => {
  const [isSmallScreen, setIsSmallScreen] = useState(false);

  useEffect(() => {
    const update = () => {
      setIsSmallScreen(window.innerWidth < smallestDesktop.portrait.width);
    };

    update();
    window.addEventListener('resize', update);

    return () => {
      window.removeEventListener('resize', update);
    };
  }, []);

  return { isSmallScreen };
};
