import { css } from '@emotion/react';
import pSeries from 'p-series';
import { FC, ReactNode } from 'react';
import { DropTargetMonitor, useDrop } from 'react-dnd';
import { NativeTypes } from 'react-dnd-html5-backend';
import { grey50 } from '../../primitives';
import { noop } from '../../utils';

const acceptableFileTypes = ['application/json'];
const maxFileSizeBytes = 100_000;

const validateItemAndGetFile = (item: DataTransferItem) => {
  const file = item.getAsFile();
  if (!file) {
    console.error('Expected item to be a file but received item', item);
    throw new Error('Received an item that is not a file');
  }

  if (!acceptableFileTypes.includes(file.type)) {
    console.error(
      'Expected one of types',
      acceptableFileTypes,
      'but received file',
      file,
      'with type',
      file.type
    );
    throw new Error(`Cannot import file of type ${file.type}`);
  }

  if (file.size > maxFileSizeBytes) {
    console.error(
      'Expected only files smaller than',
      maxFileSizeBytes,
      'bytes but received file',
      file,
      'with size',
      file.size
    );
    throw new Error(
      `File too big (${file.size} bytes). Will only accept files smaller than ${maxFileSizeBytes} bytes.`
    );
  }

  return file;
};

const dropStyles = css({
  backgroundColor: grey50.rgb,
});

interface DragAndDropImportNotebookProps {
  readonly onImport?: (source: string) => Promise<void> | void;
  readonly onError?: (err: Error) => void;
  readonly children: ReactNode;
}

export const DragAndDropImportNotebook = ({
  onImport = noop,
  onError = noop,
  children,
}: DragAndDropImportNotebookProps): ReturnType<FC> => {
  // TODO isNodeList
  const [{ canDrop, isOver }, drop] = useDrop<
    DataTransfer,
    void,
    { canDrop: boolean; isOver: boolean }
  >({
    accept: [NativeTypes.FILE],
    drop: (data) => {
      pSeries(
        Array.from(data.items).map((item) => async () => {
          try {
            const file = validateItemAndGetFile(item);
            await onImport(await file.text());
          } catch (err) {
            onError(err);
          }
        })
      );
    },
    canDrop: (data) => {
      return Array.from(data.items).some((item) => {
        try {
          validateItemAndGetFile(item);
          return true;
        } catch {
          return false;
        }
      });
    },
    collect: (monitor: DropTargetMonitor) => {
      return {
        isOver: monitor.isOver(),
        canDrop: monitor.canDrop(),
      };
    },
  });
  return (
    <div css={isOver && canDrop && dropStyles} ref={drop}>
      {children}
    </div>
  );
};
