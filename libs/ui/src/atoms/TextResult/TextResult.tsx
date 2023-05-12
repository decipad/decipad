import { Tooltip } from '../Tooltip/Tooltip';
import { characterLimitStyles } from '../../styles/results';

function TextResult({
  value,
  variant,
  tooltip = true,
}: {
  value: string;
  variant: string;
  tooltip: boolean;
}) {
  if (!tooltip || value.length < 15) {
    return <p>{value}</p>;
  }

  const trigger = (
    <p
      css={[
        characterLimitStyles,
        variant === 'inline' ? { maxWidth: '120px' } : { maxWidth: '205px' },
      ]}
    >
      {value}
    </p>
  );

  return <Tooltip trigger={trigger}>{value}</Tooltip>;
}

export default TextResult;
