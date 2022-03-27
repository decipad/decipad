import { PlateComponent } from '@decipad/editor-types';

export const TableHeaderCell: PlateComponent = ({ children }) => {
  // do not show these, as the headers are displayed by the table ui component
  return <th css={{ display: 'hidden' }}>{children}</th>;
};
