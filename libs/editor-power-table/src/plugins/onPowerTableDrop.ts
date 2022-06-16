import { MyEditor } from '@decipad/editor-types';
import { TEditor } from '@udecode/plate';
import { DragEvent } from 'react';
import { onSmartCellAggregationDrop } from './onSmartCellAggregationDrop';

export const onPowerTableDrop =
  (editor: TEditor) => (event: DragEvent<Element>) => {
    onSmartCellAggregationDrop(editor as MyEditor, event);
  };
