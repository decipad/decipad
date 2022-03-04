import { css } from '@emotion/react';
import { FC, ReactNode } from 'react';
import { DropTargetMonitor, useDrop } from 'react-dnd';
import { NativeTypes } from 'react-dnd-html5-backend';
import { grey50 } from '../../primitives';
import { noop } from '../../utils';

const acceptableFileTypes = ['application/json'];
const maxFileSizeBytes = 100000;

type DropItem = { files: File[] } | undefined;
type AcceptanceReturn = readonly [true] | readonly [false, string];

const isFileAcceptable = (file: File): AcceptanceReturn => {
  if (acceptableFileTypes.indexOf(file.type) < 0) {
    return [false, `Cannot not import file of type ${file.type}`];
  }

  if (file.size > maxFileSizeBytes) {
    return [
      false,
      `File too big (${file.size}). Will only accept files smaller than ${maxFileSizeBytes} bytes`,
    ];
  }

  return [true];
};

const dropStyles = css({
  backgroundColor: grey50.rgb,
});

interface DragAndDropImportNotebookProps {
  readonly onImport?: (source: string) => Promise<void>;
  readonly onError?: (err: string) => void;
  readonly children: ReactNode;
}

export const DragAndDropImportNotebook = ({
  onImport = () => Promise.resolve(),
  onError = noop,
  children,
}: DragAndDropImportNotebookProps): ReturnType<FC> => {
  const [{ canDrop, isOver }, drop] = useDrop({
    accept: [NativeTypes.FILE],
    drop: (item: DropItem) =>
      Promise.all(
        (item?.files ?? []).map(async (file) => {
          const [canAccept, reason] = isFileAcceptable(file);
          if (canAccept) {
            // eslint-disable-next-line no-await-in-loop
            try {
              await onImport(await file.text());
            } catch (err) {
              onError((err as Error).message);
            }
          } else if (!canAccept) {
            // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
            onError?.(reason || 'Unknown error importing notebook');
          }
        })
      ),
    canDrop: (item: DropItem) => {
      return item?.files.some(isFileAcceptable) || false;
    },
    collect: (monitor: DropTargetMonitor) => {
      const canDropFile = monitor.getItemType() === NativeTypes.FILE;
      return {
        isOver: monitor.isOver(),
        canDrop: canDropFile,
      };
    },
  });
  return (
    <div css={isOver && canDrop && dropStyles} ref={drop}>
      {children}
    </div>
  );
};
