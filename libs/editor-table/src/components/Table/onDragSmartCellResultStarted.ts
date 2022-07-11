import { MyEditor } from '@decipad/editor-types';
import { ComponentProps } from 'react';
import { setSlateFragment } from '@decipad/editor-utils';
import { organisms } from '@decipad/ui';

export const DRAG_SMART_CELL_RESULT = 'smart-cell-result';

export const onDragSmartCellResultStarted =
  (
    editor: MyEditor
  ): NonNullable<
    ComponentProps<typeof organisms.EditorTable>['onDragStartSmartCell']
  > =>
  (data) =>
  (e) => {
    // eslint-disable-next-line no-param-reassign
    editor.dragging = DRAG_SMART_CELL_RESULT;

    setSlateFragment(e.dataTransfer, [data]);

    editor.setFragmentData(e.dataTransfer, 'drag');
  };
