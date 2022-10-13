import { createPortal } from 'react-dom';
import { PropsWithChildren, useCallback, useEffect } from 'react';
import {
  EditingCodeLine,
  useEditorBubblesContext,
} from '@decipad/react-contexts';
import { noop } from 'lodash';
import { grey50 } from '@decipad/ui';

/**
 * Moves code line to an active number for editing
 */
export const useCodeLinePortal = (
  elementId: string
): { codeLine: EditingCodeLine; hide: () => void } | null => {
  const { codeLine, setCodeLine } = useEditorBubblesContext();

  const hide = useCallback(() => {
    setCodeLine(undefined);
  }, [setCodeLine]);

  if (!codeLine) return null;
  if (codeLine.portal == null) return null;
  if (codeLine.id !== elementId) return null;

  return { codeLine, hide };
};

/**
 * Moves code line to an active number for editing
 */
export const CodeLineTeleport: React.FC<
  PropsWithChildren<{
    codeLine?: EditingCodeLine;
    onBlur?(): void;
  }>
> = ({ codeLine, children, onBlur = noop }) => {
  const portal = codeLine?.portal;
  const isVisible = codeLine != null && portal != null;
  // const shouldLock = isVisible;

  useEffect(() => onBlur, [onBlur]);
  // useEffect(() => {
  //   if (!isVisible && onBlur) onBlur();
  // }, [isVisible]);

  // useLockInteractions(shouldLock, onBlur);

  if (!isVisible) {
    return <>{children}</>;
  }

  const editable = (
    <div
      css={{
        pointerEvents: 'all',
        position: 'absolute',
        top: `${codeLine.numberOffsetY}`,
        width: '100%',
        zIndex: 10,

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

  return createPortal(editable, portal);
};

// @ts-ignore
// eslint-disable-next-line @typescript-eslint/no-unused-vars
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
