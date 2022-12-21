import { createPortal } from 'react-dom';
import { PropsWithChildren, useEffect, useRef, useState } from 'react';
import { noop } from 'lodash';
import { useWindowListener } from '@decipad/react-utils';
import { ShadowCalcPortal } from '@decipad/react-contexts';
import { CodeLinePlaceholder, CodeLineFloat } from '@decipad/ui';

const DISMISS_KEYS = ['Escape', 'Enter'];

/**
 * Moves code line to an active number for editing
 */
export const CodeLineTeleport: React.FC<
  PropsWithChildren<{
    codeLine?: ShadowCalcPortal;
    onDismiss?(): void;
    onTeleport?(): void;
    onBringBack?(): void;
  }>
> = ({
  codeLine,
  children,
  onDismiss = noop,
  onTeleport = noop,
  onBringBack = noop,
}) => {
  const portal = codeLine?.element;
  const isVisible = codeLine != null && portal != null;

  const teleportRef = useRef<typeof onTeleport>(null);

  // eslint-disable-next-line no-param-reassign
  // @ts-ignore
  teleportRef.current = onTeleport;

  useEffect(() => {
    if (isVisible) {
      teleportRef.current?.();
    }
  }, [isVisible, teleportRef]);

  useWindowListener(
    'keydown',
    (event) => {
      if (isVisible && DISMISS_KEYS.includes(event.key)) {
        event.stopPropagation();
        event.preventDefault();
        onDismiss();
      }
    },
    true
  );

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
    <CodeLineFloat offsetTop={codeLine.offsetY}>{children}</CodeLineFloat>
  );

  return (
    <>
      <CodeLinePlaceholder height={contentHeight} onBringBack={onBringBack} />
      {createPortal(editable, portal)}
    </>
  );
};

// TODO: analytics

/**
 * By moving the code line to the active number, we can make it easier to edit
 * the number. This is especially useful when the number is long and the user
 * needs to scroll to edit it.
 *
 * Analytics. The happy path is:
 *  - User clicks on a number
 * - Code line is moved to the number
 * - User edits the number
 * - User clicks on the code line to dismiss it
 * - Code line is moved back to the original position
 *
 * What we want to track:
 * - Converting a number to a code line
 * - Pressing = mid paragraph to create a new number
 * - Teleporting a code line
 * - Blurring teleported code line (by click or by pressing enter)
 */
