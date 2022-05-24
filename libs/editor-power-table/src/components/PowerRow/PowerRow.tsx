import { FC } from 'react';
import { atoms, molecules, organisms } from '@decipad/ui';
import { Result } from '@decipad/computer';
import { RowLayout } from '../../types';
import { SmartRow } from '../SmartRow';

interface PowerRowProps {
  layout: RowLayout;
  isLastRow?: boolean;
}

export const PowerRow: FC<PowerRowProps> = ({
  layout,
  isLastRow = false,
}: PowerRowProps) => {
  const smartRowColSpan = layout.restColumns.length;
  return (
    <>
      <molecules.PowerTableRow>
        <atoms.PowerTableHeader
          rowSpan={layout.headerRowSpan || 1}
          isBottomLeftHeader={isLastRow}
          isLastHeader={layout.rest.length === 0}
        >
          <organisms.CodeResult
            value={layout.value as Result.Result['value']}
            variant="inline"
            type={layout.type}
          />
        </atoms.PowerTableHeader>
      </molecules.PowerTableRow>
      {layout.rest.map((r, index) => {
        return <PowerRow key={index} layout={r}></PowerRow>;
      })}
      {smartRowColSpan > 0 && layout.smartRowRowSpan > 0 && (
        <tr>
          <th
            colSpan={layout.restColumns.length}
            rowSpan={layout.smartRowRowSpan}
          >
            RS for {JSON.stringify(layout.value)} = {layout.smartRowRowSpan}
          </th>
        </tr>
      )}
    </>
  );
};
