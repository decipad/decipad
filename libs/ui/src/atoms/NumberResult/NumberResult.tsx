import { useComputer } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { FC } from 'react';
import { N } from '@decipad/number';
import { CodeResultProps } from '../../types';
import { Tooltip } from '../Tooltip/Tooltip';

export const NumberResult: FC<CodeResultProps<'number'>> = ({
  type,
  value,
  tooltip = true,
  variant,
}) => {
  const computer = useComputer();

  const formatted = computer.formatNumber(type, N(value));

  const fullResult = (
    <p
      css={
        tooltip && [
          charLimit,
          variant === 'inline' ? { maxWidth: '120px' } : { maxWidth: '210px' },
        ]
      }
    >
      {formatted.asString}
    </p>
  );
  const trigger = (
    <span
      data-testid={`number-result:${formatted.asString}`}
      data-highlight-changes
    >
      {fullResult}
    </span>
  );

  if (!tooltip || formatted.asString === formatted.asStringPrecise) {
    return trigger;
  }

  return (
    <Tooltip trigger={trigger} stopClickPropagation>
      {formatted.asString}
    </Tooltip>
  );
};

const charLimit = css({
  textOverflow: 'ellipsis',
  overflow: 'hidden',
  whiteSpace: 'nowrap',
});
