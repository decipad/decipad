import { ReactNode, useContext, useEffect, useRef } from 'react';
import { NameSyncContext } from './NameLengthSynchronizationProvider';

/** Measures its own contents' length and reports it to NameLengthSynchronizationProvider.
 * NameLengthSynchronizationProvider can ask for a length, which is also applied.
 *
 * Two nested elements: a "width receiver" and a "width sender"
 */
export const NameLengthSynchronizationReceiver = ({
  topLevelBlockId,
  children,
}: {
  topLevelBlockId: string | undefined;
  children: ReactNode;
}) => {
  const { targetLengths, setMeasuredLength } = useContext(NameSyncContext);
  const sizeHaverRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (!sizeHaverRef.current || !topLevelBlockId) {
      return;
    }
    // Use a ResizeObserver to report changes of sizeHaverRef's size
    const report = () => {
      const { width } = sizeHaverRef.current?.getBoundingClientRect() ?? {
        width: 0,
      };
      setMeasuredLength(topLevelBlockId, width);
    };
    const observer = new ResizeObserver(report);
    report();
    observer.observe(sizeHaverRef.current);
    return () => {
      setMeasuredLength(topLevelBlockId, undefined);
      observer.disconnect();
    };
  }, [sizeHaverRef.current, setMeasuredLength, children]);

  const width = topLevelBlockId && targetLengths.get(topLevelBlockId);
  return (
    <span
      css={{ display: 'inline-block' }}
      style={width ? { minWidth: width } : undefined}
    >
      <span css={{ whiteSpace: 'nowrap' }} ref={sizeHaverRef}>
        {children}
      </span>
    </span>
  );
};
