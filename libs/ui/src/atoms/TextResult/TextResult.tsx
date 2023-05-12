import { css } from '@emotion/react';
import { Tooltip } from '../Tooltip/Tooltip';

function TextResult({
  value,
  variant,
  tooltip = true,
}: {
  value: string;
  variant: string;
  tooltip: boolean;
}) {
  if (!tooltip || value.length < 20) {
    return <p>{value}</p>;
  }

  const trigger = (
    <p
      css={[
        charLimit,
        variant === 'inline' ? { maxWidth: '120px' } : { maxWidth: '210px' },
      ]}
    >
      {value}
    </p>
  );

  return <Tooltip trigger={trigger}>{value}</Tooltip>;
}

const charLimit = css({
  textOverflow: 'ellipsis',
  overflow: 'hidden',
  whiteSpace: 'nowrap',
});

export default TextResult;
