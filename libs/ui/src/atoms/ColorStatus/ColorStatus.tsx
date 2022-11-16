import { css } from '@emotion/react';
import { noop } from 'lodash';
import { FC } from 'react';
import { transparency, weakOpacity } from '../../primitives';
import { colorSwatches } from '../../utils';
import { ColorStatusCircle } from './ColorStatusCircle';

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
    stroke: colorSwatches.Catskill.highlight,
    bg: colorSwatches.Catskill.base,
  },
  'To Do': {
    stroke: colorSwatches.Perfume.highlight,
    bg: colorSwatches.Perfume.base,
  },
  'In Progress': {
    stroke: colorSwatches.Malibu.highlight,
    bg: colorSwatches.Malibu.base,
  },
  Review: {
    stroke: colorSwatches.Rose.highlight,
    bg: colorSwatches.Rose.base,
  },
  Done: {
    stroke: colorSwatches.Sulu.highlight,
    bg: colorSwatches.Sulu.base,
  },
};

export type ColorStatusProps = {
  readonly name: TColorStatus;
  readonly selected?: boolean;
  readonly variantStyles?: boolean;
  readonly onChangeStatus?: (status: TColorStatus) => void;
  readonly toggleActionsOpen?: () => void;
};

export const ColorStatus = ({
  name = 'No Status',
  selected = false,
  onChangeStatus = noop,
  toggleActionsOpen = noop,
}: ColorStatusProps): ReturnType<FC> => {
  return (
    <button
      css={[
        { display: 'flex', alignItems: 'center', gap: '5px' },
        selected &&
          css({
            backgroundColor: transparency(
              statusColors[name].stroke,
              weakOpacity
            ).rgba,
            borderRadius: '8px',
          }),
      ]}
      onClick={() => {
        onChangeStatus(name);
        toggleActionsOpen();
      }}
    >
      <ColorStatusCircle name={name} />
      <span>{name}</span>
    </button>
  );
};
