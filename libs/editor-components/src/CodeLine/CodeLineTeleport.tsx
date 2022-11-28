import { createPortal } from 'react-dom';
import { PropsWithChildren, useEffect, useRef, useState } from 'react';
import { noop } from 'lodash';
import { useDelayedTrue } from '@decipad/react-utils';
import { ShadowCalcPortal } from '@decipad/react-contexts';
import { grey50, cssVar } from '@decipad/ui';

const DISMISS_KEYS = ['Escape', 'Enter'];

/**
 * Moves code line to an active number for editing
 */
export const CodeLineTeleport: React.FC<
  PropsWithChildren<{
    codeLine?: ShadowCalcPortal;
    onBlur?(): void;
    onTeleport?(): void;
  }>
> = ({ codeLine, children, onBlur = noop, onTeleport = noop }) => {
  const portal = codeLine?.element;
  const isVisible = codeLine != null && portal != null;

  // TODO: ENG-1398 It maybe better to use overlay behind teleport element
  const shouldLock = useDelayedTrue(isVisible, 100);

  useLockInteractions(shouldLock, onBlur);

  const teleportRef = useRef<typeof onTeleport>(null);

  // eslint-disable-next-line no-param-reassign
  // @ts-ignore
  teleportRef.current = onTeleport;

  useEffect(
    () => (isVisible ? teleportRef.current?.() : noop()),
    [isVisible, teleportRef]
  );

  useEffect(() => {
    if (!isVisible) return noop;

    const onKeyDown = (event: KeyboardEvent) => {
      if (DISMISS_KEYS.includes(event.key)) {
        event.stopPropagation();
        event.preventDefault();
        onBlur();
      }
    };

    document.addEventListener('keydown', onKeyDown, true);

    return () => document.removeEventListener('keydown', onKeyDown, true);
  }, [isVisible, onBlur]);

  const [contentHeight, setContentHeight] = useState(0);
  const codeLineRef = useRef<HTMLSpanElement>(null);
  const currentHeight = codeLineRef.current?.offsetHeight || 0;

  useEffect(() => {
    if (isVisible) return;
    if (currentHeight === 0) return;

    setContentHeight(currentHeight);
  }, [isVisible, currentHeight, setContentHeight]);

  if (!isVisible) {
    return <span ref={codeLineRef}>{children}</span>;
  }

  const editable = (
    <div
      css={{
        pointerEvents: 'all',
        position: 'absolute',
        left: 0,
        top: `${codeLine.offsetY}px`,
        width: '100%',
        zIndex: 10,
        marginTop: '2px',

        cursor: 'initial',

        borderRadius: '12px',
        backgroundColor: grey50.rgb,
      }}
      onClick={(ev) => {
        ev.stopPropagation();
      }}
    >
      {children}

      <div
        css={{
          height: '36px',
          fontSize: '12px',
          fontWeight: 500,

          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',

          padding: '0 12px',
        }}
      >
        <div css={{ width: '1.5rem' }}></div>
        <div>Close with ESC or ENTER</div>
      </div>
    </div>
  );

  return (
    <>
      <CodeLinePlaceholder height={contentHeight} />
      {createPortal(editable, portal)}
    </>
  );
};

const CodeLinePlaceholder: React.FC<{ height: number }> = ({ height }) => (
  <div
    css={{
      opacity: 0.6,
      borderRadius: '10px',
      height: `${height}px`,

      border: `1px solid ${cssVar('strongHighlightColor')}`,
      backgroundColor: cssVar('highlightColor'),
    }}
  >
    &nbsp;
  </div>
);

// FIXME: ENG-1398
const useLockInteractions = (lock: boolean, onBlur: () => void) => {
  useEffect(() => {
    if (!lock) return noop;

    const root = document.getElementById('root');
    if (!root) return noop;

    root.style.pointerEvents = 'none';
    document.body.addEventListener('click', onBlur);

    return () => {
      root.style.removeProperty('pointer-events');
      document.body.removeEventListener('click', onBlur);
    };
  }, [lock, onBlur]);
};
