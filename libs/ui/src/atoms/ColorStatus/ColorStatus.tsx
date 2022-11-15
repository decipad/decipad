import { css } from '@emotion/react';
import { FC } from 'react';
import { Check } from '../../icons';
import { colorSwatches } from '../../utils';

export type TColorStatus =
  | 'No Status'
  | 'To Do'
  | 'In Progress'
  | 'Review'
  | 'Done';

export const AvailableColorStatus: TColorStatus[] = [
  'No Status',
  'To Do',
  'In Progress',
  'Review',
  'Done',
];

const statusColors = {
  'No Status': {
    stroke: colorSwatches.Catskill.highlight.rgb,
    bg: colorSwatches.Catskill.base.rgb,
  },
  'To Do': {
    stroke: colorSwatches.Perfume.highlight.rgb,
    bg: colorSwatches.Perfume.base.rgb,
  },
  'In Progress': {
    stroke: colorSwatches.Malibu.highlight.rgb,
    bg: colorSwatches.Malibu.base.rgb,
  },
  Review: {
    stroke: colorSwatches.Rose.highlight.rgb,
    bg: colorSwatches.Rose.base.rgb,
  },
  Done: {
    stroke: colorSwatches.Sulu.highlight.rgb,
    bg: colorSwatches.Sulu.base.rgb,
  },
};

type ColorStatusProps = {
  readonly name: TColorStatus;
  readonly selected?: boolean;
};

export const ColorStatus = ({
  name = 'No Status',
  selected = false,
}: ColorStatusProps): ReturnType<FC> => {
  return (
    <span
      css={css({
        height: '12px',
        width: '12px',
        borderRadius: 999999,
        backgroundColor: statusColors[name].bg,
        border: `1.1px solid ${statusColors[name].stroke}`,
        '> svg > path': {
          stroke: `${statusColors[name].stroke}`,
        },
      })}
    >
      {selected ? <Check /> : ''}
    </span>
  );
};
