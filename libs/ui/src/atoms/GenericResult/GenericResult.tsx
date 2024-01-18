/* eslint decipad/css-prop-named-variable: 0 */
import { FC } from 'react';
import { characterLimitStyles } from '../../styles/results';
import { Tooltip } from '../Tooltip/Tooltip';
import { CodeResultProps } from '../../types';
import { formatResult } from '@decipad/format';

export const GenericResult: FC<CodeResultProps> = ({
  value,
  type,
  variant,
}) => {
  const serialisedValue = formatResult('en-US', value, type);
  const fullString = <span>{serialisedValue}</span>;

  const trigger = (
    <span
      data-testid={`text-result:${serialisedValue}`}
      data-highlight-changes
      css={[
        characterLimitStyles,
        variant === 'inline' ? { maxWidth: '120px' } : { maxWidth: '205px' },
      ]}
    >
      {fullString}
    </span>
  );

  return (
    <Tooltip trigger={trigger}>
      {serialisedValue.length > 300
        ? `${serialisedValue.substring(0, 300)}…`
        : serialisedValue}
    </Tooltip>
  );
};
