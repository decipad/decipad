import { useComputer } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { FC } from 'react';
import { N } from '@decipad/number';
import { CodeResultProps } from '../../types';
import { Tooltip } from '../Tooltip/Tooltip';

const numberResultStyles = css({
  textOverflow: 'ellipsis',
  overflow: 'hidden',
  display: 'inline',
  verticalAlign: 'baseline',
  lineHeight: 1.2,
  fontFeatureSettings: '"tnum"',
});

export const NumberResult: FC<CodeResultProps<'number'>> = ({
  type,
  value,
  variant,
  tooltip = true,
}) => {
  const computer = useComputer();

  const formatted = computer.formatNumber(type, N(value));

  let charLimit = 12;
  if (variant === 'inline') {
    charLimit = 20;
  }

  const fullResult = (
    <span css={numberResultStyles}>
      {formatted.asString.length > charLimit
        ? formatted.asString.slice(0, charLimit) + '...'
        : formatted.asString}
    </span>
  );

  const trigger = (
    <span
      data-testid={`number-result:${formatted.asString}`}
      data-highlight-changes
      css={numberResultStyles}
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
