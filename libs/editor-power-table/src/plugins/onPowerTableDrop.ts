import { MyEditor } from '@decipad/editor-types';
import { DragEvent } from 'react';
import { onSmartCellAggregationDrop } from './onSmartCellAggregationDrop';

export const onPowerTableDrop =
  (editor: MyEditor) => (event: DragEvent<HTMLElement>) => {
    onSmartCellAggregationDrop();
  };
