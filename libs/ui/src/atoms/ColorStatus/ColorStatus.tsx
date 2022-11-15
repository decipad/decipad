import { css } from '@emotion/react';
import { noop } from 'lodash';
import { FC } from 'react';
import { transparency, weakOpacity } from '../../primitives';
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

export const statusColors = {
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
  readonly onChangeStatus?: (status: TColorStatus) => void;
};

export const ColorStatus = ({
  name = 'No Status',
  selected = false,
  onChangeStatus = noop,
}: ColorStatusProps): ReturnType<FC> => {
  return (
    <button
      css={[
        { display: 'flex', alignItems: 'center', gap: '5px' },
        selected &&
          css({
            backgroundColor: transparency(
              colorSwatches.Malibu.base,
              weakOpacity
            ).rgba,
            borderRadius: '8px',
          }),
      ]}
      onClick={() => onChangeStatus(name)}
    >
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
          '> svg': {
            height: '100%',
            width: '100%',
          },
        })}
      ></span>
      <span>{name}</span>
    </button>
  );
};
