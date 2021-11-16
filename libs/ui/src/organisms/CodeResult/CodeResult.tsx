import { getResultTypeComponent, ResultVariantProps } from '../../lib/results';

export const CodeResult = ({
  value,
  variant,
  type,
}: ResultVariantProps): ReturnType<React.FC> => {
  const Result = getResultTypeComponent({ value, variant, type });
  if (Result == null) {
    console.error(
      'Invalid inline result for value, variant and type:',
      value,
      variant,
      type
    );
    throw new Error('Invalid inline result.');
  }

  return <Result value={value} type={type} />;
};
