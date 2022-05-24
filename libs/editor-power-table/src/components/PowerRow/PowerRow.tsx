import { FC } from 'react';
import { atoms, molecules, organisms } from '@decipad/ui';
import { Result } from '@decipad/computer';
import { RowLayout } from '../../types';

interface PowerRowProps {
  layout: RowLayout;
  isLastRow?: boolean;
}

export const PowerRow: FC<PowerRowProps> = ({
  layout,
  isLastRow = false,
}: PowerRowProps) => (
  <>
    <molecules.PowerTableRow>
      <atoms.PowerTableHeader
        rowSpan={layout.rowSpan}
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
    {layout.rest.map((r, index) => (
      <PowerRow key={index} layout={r}></PowerRow>
    ))}
  </>
);
