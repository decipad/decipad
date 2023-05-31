/* eslint decipad/css-prop-named-variable: 0 */
import { N } from '@decipad/number';
import { useComputer } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { FC } from 'react';
import { cssVar, p13Bold } from '../../primitives';
import { characterLimitStyles } from '../../styles/results';
import { CodeResultProps } from '../../types';
import { Tooltip } from '../Tooltip/Tooltip';

export const NumberResult: FC<CodeResultProps<'number'>> = ({
  type,
  value,
  tooltip = true,
  variant = 'block',
}) => {
  const computer = useComputer();

  const formatted = computer.formatNumber(type, N(value));
  const preciseString = formatted.asStringPrecise;
  const unitPart = formatted.partsOf.find(
    (part) => part.type === 'unit'
  )?.value;
  const currencyPart = formatted.partsOf.find(
    (part) => part.type === 'currency'
  )?.value;

  const fullResult = <span>{formatted.asString}</span>;
  const trigger = (
    <span
      data-testid={`number-result:${formatted.asString}`}
      data-highlight-changes
      css={
        tooltip && [
          characterLimitStyles,
          variant === 'inline' ? { maxWidth: '120px' } : { maxWidth: '205px' },
        ]
      }
    >
      {fullResult}
    </span>
  );

  if (!tooltip || formatted.asString === preciseString) {
    return trigger;
  }

  return (
    <Tooltip trigger={trigger} stopClickPropagation>
      <p>
        <strong css={tooltipStrongStyles}>Number:</strong> {currencyPart}
        {preciseString}
      </p>
      <p>
        <strong css={tooltipStrongStyles}>Unit:</strong> {unitPart}
      </p>
    </Tooltip>
  );
};

const tooltipStrongStyles = [
  p13Bold,
  css({ color: cssVar('backgroundColor') }),
];
