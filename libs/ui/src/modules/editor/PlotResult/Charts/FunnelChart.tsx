import { useThemeFromStore } from '@decipad/react-contexts';
import styled from '@emotion/styled';
import { colorSchemes } from 'libs/ui/src/primitives';
import {
  Funnel,
  LabelList,
  Legend,
  FunnelChart as ReFunnelChart,
  ResponsiveContainer,
} from 'recharts';
import { chartHeight, defaultChartMargins, renderPieLegend } from '../helpers';
import { FunnelChartProps } from './types';

export const FunnelChart = ({
  table,
  xColumnName,
  yColumnNames,
  colorScheme,
  orientation = 'horizontal',
  showDataLabel = false,
}: FunnelChartProps) => {
  const [isDarkTheme] = useThemeFromStore();

  const scheme = colorSchemes[colorScheme];
  const colors = isDarkTheme
    ? scheme.dark_mode_colors
    : scheme.light_mode_colors;

  const TransformContainer = styled.div`
    transform: ${orientation === 'horizontal' ? 'rotate(90deg)' : 'none'};
    transform-origin: center;
    display: flex;
    align-items: center;
    justify-content: center;
  `;

  return (
    <TransformContainer>
      <ResponsiveContainer height={chartHeight} width="100%">
        <ReFunnelChart margin={defaultChartMargins}>
          {yColumnNames?.map((columnName, i) => {
            const currentColor = colors[(i + 1) % colors.length].hex;
            console.log({ columnName, currentColor, xColumnName });
            return (
              <Funnel
                key={`${columnName}-${i}`}
                dataKey={columnName}
                data={table}
                fill={currentColor}
              >
                <LabelList
                  position="right"
                  fill="#000"
                  stroke="none"
                  dataKey={xColumnName}
                />
              </Funnel>
            );
          })}
          {yColumnNames && yColumnNames.length > 1 && (
            <Legend content={renderPieLegend} />
          )}
        </ReFunnelChart>
      </ResponsiveContainer>
    </TransformContainer>
  );
};
