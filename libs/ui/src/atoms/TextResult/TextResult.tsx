import { Tooltip } from '../Tooltip/Tooltip';

function TextResult({ value, variant }: { value: string; variant: string }) {
  let charLimit = 15;
  if (variant === 'inline') {
    charLimit = 20;
  }
  const trigger = (
    <span>
      {value.length > charLimit ? value.slice(0, charLimit) + '...' : value}
    </span>
  );

  return <Tooltip trigger={trigger}>{value}</Tooltip>;
}

export default TextResult;
