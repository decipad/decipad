import { PlateComponent } from '@decipad/editor-types';
import { atoms } from '@decipad/ui';
import { useSelected } from 'slate-react';
import { DecorationCellUnit } from '../../types';

export const TableCellUnitLeaf: PlateComponent = (props) => {
  const { attributes, leaf } = props;
  const focused = useSelected();
  const l = leaf as unknown as DecorationCellUnit;

  return (
    <div {...attributes}>
      <atoms.TableCellWithUnit unit={l.unitString} showUnit={!focused}>
        {props.children}
      </atoms.TableCellWithUnit>
    </div>
  );
};
