import { DataViewElement } from '@decipad/editor-types';
import { Program, getExprRef } from '@decipad/remote-computer';
import { parseElementAsVariableAssignment } from '../../utils/parseElementAsVariableAssignment';

export const dataViewToOutputAssign = (dataView: DataViewElement): Program =>
  parseElementAsVariableAssignment(dataView.id, getExprRef(dataView.id), {
    type: 'directive',
    args: [
      'as',
      { type: 'ref', args: [`${dataView.id}_shadow`] },
      { type: 'ref', args: ['table'] },
    ],
  });
