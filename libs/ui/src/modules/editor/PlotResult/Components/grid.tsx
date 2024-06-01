import { CartesianGrid } from 'recharts';
import { plotBorder } from './styles';

export const renderGrid = () => [
  <CartesianGrid
    stroke={plotBorder}
    horizontal={true}
    vertical={true}
    strokeDasharray="3 3"
  />,
];
