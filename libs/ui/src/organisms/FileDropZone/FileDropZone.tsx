import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { FC, PropsWithChildren } from 'react';
import { DropTargetMonitor, useDrop } from 'react-dnd';
import { NativeTypes } from 'react-dnd-html5-backend';

export type FileDropzoneProps = PropsWithChildren<{
  enabled: boolean;
  onFileDropped?: (file: File) => void;
}>;

const isOverStyles = css({
  border: '2px dashed yellow',
});

export const FileDropzone: FC<FileDropzoneProps> = ({
  enabled,
  onFileDropped = noop,
  children,
}) => {
  const [{ isOver }, drop] = useDrop({
    accept: enabled ? [NativeTypes.FILE] : [],
    drop(item: { files: File[] }) {
      for (const file of item.files) {
        onFileDropped(file);
      }
    },
    canDrop: () => enabled,
    collect: (monitor: DropTargetMonitor) => {
      return {
        isOver: monitor.isOver(),
        canDrop: monitor.canDrop(),
      };
    },
  });

  const styles = isOver ? isOverStyles : false;

  return (
    <div css={styles} ref={drop}>
      {children}
    </div>
  );
};
