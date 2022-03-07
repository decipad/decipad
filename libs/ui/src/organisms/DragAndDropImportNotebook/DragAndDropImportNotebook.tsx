import { css } from '@emotion/react';
import pSeries from 'p-series';
import { FC, ReactNode } from 'react';
import { DropTargetMonitor, useDrop } from 'react-dnd';
import { NativeTypes } from 'react-dnd-html5-backend';
import { grey50 } from '../../primitives';
import { noop } from '../../utils';

const acceptableFileTypes = ['application/json'];
const maxFileSizeBytes = 100_000;

type DropItem = { files: File[]; items: DataTransferItemList } | undefined;
type AcceptanceResult = readonly [true] | readonly [false, string];

const isFileAcceptableWithReason = (
  file: File | DataTransferItem
): AcceptanceResult => {
  if (!acceptableFileTypes.includes(file.type)) {
    return [false, `Cannot import file of type ${file.type}`];
  }

  if (file instanceof File && file.size > maxFileSizeBytes) {
    return [
      false,
      `File too big (${file.size}). Will only accept files smaller than ${maxFileSizeBytes} bytes`,
    ];
  }

  return [true];
};

const isFileAcceptable = (file: File | DataTransferItem): boolean => {
  return isFileAcceptableWithReason(file)[0];
};

const dropStyles = css({
  backgroundColor: grey50.rgb,
});

interface DragAndDropImportNotebookProps {
  readonly onImport?: (source: string) => Promise<void> | void;
  readonly onError?: (err: string) => void;
  readonly children: ReactNode;
}

export const DragAndDropImportNotebook = ({
  onImport = noop,
  onError = noop,
  children,
}: DragAndDropImportNotebookProps): ReturnType<FC> => {
  const [{ canDrop, isOver }, drop] = useDrop({
    accept: [NativeTypes.FILE],
    drop: (item: DropItem) => {
      pSeries(
        (item?.files ?? []).map((file) => async () => {
          const [canAccept, reason] = isFileAcceptableWithReason(file);
          if (canAccept) {
            // eslint-disable-next-line no-await-in-loop
            try {
              await onImport(await file.text());
            } catch (err) {
              onError((err as Error).message);
            }
          } else if (!canAccept) {
            // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
            onError?.(reason || 'Unknown error while importing notebook');
          }
        })
      );
    },
    canDrop: (item: DropItem) => {
      const can =
        Array.from(item?.items || []).some(isFileAcceptable) ||
        item?.files.some(isFileAcceptable) ||
        false;
      return can;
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
