import { useComputer } from '@decipad/editor-hooks';
import { ReferenceLine as ReReferenceLine } from 'recharts';
import { BarChartProps } from '../Charts/types';
import type { Computer } from '@decipad/computer-interfaces';

interface ReferenceLineProps {
  color: string;
  orientation: BarChartProps['orientation'];
  value?: string;
}

const getVariableValue = (value: string | undefined, computer: Computer) => {
  const result = computer.getBlockIdResult$.use(value)?.result?.value;
  return result ? Number(result) : null;
};

export const ReferenceLine = ({
  color,
  orientation,
  value,
}: ReferenceLineProps) => {
  const computer = useComputer();
  const variableValue = getVariableValue(value, computer);

  return (
    <ReReferenceLine
      x={orientation === 'vertical' ? variableValue ?? 0 : undefined}
      y={orientation === 'horizontal' ? variableValue ?? 0 : undefined}
      stroke={color}
      strokeWidth={1}
      ifOverflow={variableValue !== null ? 'extendDomain' : 'hidden'}
      isFront={true}
    />
  );
};
