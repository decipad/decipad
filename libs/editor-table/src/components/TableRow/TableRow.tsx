import { PlateComponent } from '@decipad/editor-types';

export const TableRow: PlateComponent = ({ attributes, children }) => {
  return <tr {...attributes}>{children}</tr>;
};
