import { cssVar } from 'libs/ui/src/primitives';
import { CartesianGrid } from 'recharts';

export const renderGrid = () => [
  <CartesianGrid
    stroke={cssVar('borderSubdued')}
    horizontal={true}
    vertical={true}
    strokeDasharray="3 3"
  />,
];
