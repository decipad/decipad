import { DataViewElement, ELEMENT_DATA_VIEW, ELEMENT_DATA_VIEW_CAPTION } from '@decipad/editor-types';
import type { ActionParams, ActionResult } from '.';
import { nanoid } from 'nanoid';

type AppendDataViewParams = ActionParams<'appendDataView'>;
type AppendDataViewResult = ActionResult<'appendDataView'>;

export const appendDataView = ({
  sourceTableName,
  columnNames,
}: AppendDataViewParams): AppendDataViewResult => {
  const newDataView: DataViewElement = {
    type: ELEMENT_DATA_VIEW,
    id: nanoid(),
    children: [
      {type: ELEMENT_DATA_VIEW_CAPTION
      id: nanoid(),
    children: [{children: [{text: `Data View for ${sourceTableName}`}]}]}
    ]
  }
};
