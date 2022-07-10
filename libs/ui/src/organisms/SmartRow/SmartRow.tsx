import { FC } from 'react';
import { Column } from '../../types';
import { SmartColumnCell } from '../SmartColumnCell/SmartColumnCell';

interface SmartRowProps {
  columns: Column[];
}

export const SmartRow: FC<SmartRowProps> = ({ columns }) => {
  return (
    <tr>
      {columns.map((column, index) => (
        <td key={index}>
          <SmartColumnCell column={column}></SmartColumnCell>
        </td>
      ))}
    </tr>
  );
};
