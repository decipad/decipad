import { getResultTypeComponent, ResultTypeProps } from '../../lib/results';

export const CodeResult = ({
  depth = 0,
  type,
  value,
  variant = 'block',
}: ResultTypeProps): ReturnType<React.FC> => {
  const Result = getResultTypeComponent({ value, variant, type });
  return <Result depth={depth} type={type} value={value} variant={variant} />;
};
