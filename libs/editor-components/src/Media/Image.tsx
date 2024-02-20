import {
  COLUMN_KINDS,
  ELEMENT_IMAGE,
  PlateComponent,
  useMyEditorRef,
} from '@decipad/editor-types';
import {
  assertElementType,
  isDragAndDropHorizontal,
} from '@decipad/editor-utils';
import { useNodePath } from '@decipad/editor-hooks';
import { useIsEditorReadOnly } from '@decipad/react-contexts';
import { ImageElement as UIImage } from '../plate-ui';
import { DraggableBlock } from '../block-management/index';
import { useDragAndDropGetAxis, useDragAndDropOnDrop } from '../hooks';
import { useRemoveAttachmentMutation } from '@decipad/graphql-client';

export const Image: PlateComponent = (props) => {
  const { element } = props;
  assertElementType(element, ELEMENT_IMAGE);
  const readOnly = useIsEditorReadOnly();

  const editor = useMyEditorRef();
  const path = useNodePath(element);

  const isHorizontal = isDragAndDropHorizontal(false, editor, path);
  const getAxis = useDragAndDropGetAxis({ isHorizontal });
  const onDrop = useDragAndDropOnDrop({ editor, element, path, isHorizontal });

  const [, removeAttachment] = useRemoveAttachmentMutation();

  return (
    <UIImage
      draggableBlock={DraggableBlock}
      accept={isHorizontal ? COLUMN_KINDS : undefined}
      getAxis={getAxis}
      onDrop={onDrop}
      readOnly={readOnly}
      onDelete={() => {
        const attachmentId = element.url.split('/').at(-1);
        if (!attachmentId) {
          console.error('Attachment does not have ID');
          return;
        }

        removeAttachment({ attachmentId });
      }}
      {...props}
    />
  );
};
