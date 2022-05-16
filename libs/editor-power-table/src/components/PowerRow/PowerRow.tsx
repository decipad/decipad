import { FC } from 'react';
import { atoms, molecules, organisms } from '@decipad/ui';
import { RowLayout } from '../../types';

interface PowerRowProps {
  row: RowLayout;
}

export const PowerRow: FC<PowerRowProps> = ({ row }: PowerRowProps) => (
  <>
    <molecules.TableRow>
      <atoms.TableHeader rowSpan={row.rowSpan}>
        <organisms.CodeResult
          value={row.value}
          variant="inline"
          type={row.type}
        />
      </atoms.TableHeader>
    </molecules.TableRow>
    {row.rest.map((r) => (
      <PowerRow row={r}></PowerRow>
    ))}
  </>
);
