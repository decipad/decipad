import { Line, LineChart, ResponsiveContainer } from 'recharts';
import { chartHeight, defaultChartMargins } from '../helpers';
import { noDataChartStyles } from './styles';
import { renderGrid } from '../Components/grid';

export const NoDataChart = () => (
  <ResponsiveContainer width={'100%'} height={chartHeight}>
    <LineChart width={500} height={300} data={[]} margin={defaultChartMargins}>
      {renderGrid()}
      <Line type="monotone" dataKey="none" />
      <foreignObject x="0" y="0" width="100%" height="100%">
        <div style={noDataChartStyles}>No data</div>
      </foreignObject>
    </LineChart>
  </ResponsiveContainer>
);
