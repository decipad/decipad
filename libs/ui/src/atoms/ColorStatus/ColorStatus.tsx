import { css } from '@emotion/react';
import { noop } from 'lodash';
import { FC } from 'react';
import { normalOpacity, transparency } from '../../primitives';
import { baseSwatches } from '../../utils';
import { ColorStatusCircle } from './ColorStatusCircle';

export const ColorStatusNames = {
  draft: 'Draft',
  review: 'Review',
  approval: 'Approval',
  done: 'Done',
} as const;
export type TColorStatus = keyof typeof ColorStatusNames;
export const TColorKeys = Object.keys(ColorStatusNames);

export const statusColors = {
  draft: baseSwatches.Malibu,
  review: baseSwatches.Perfume,
  approval: baseSwatches.Grapefruit,
  done: baseSwatches.Sulu,
};

export const AvailableColorStatus: TColorStatus[] = Object.keys(
  statusColors
) as TColorStatus[];

export type ColorStatusProps = {
  readonly name: TColorStatus;
  readonly selected?: boolean;
  readonly variantStyles?: boolean;
  readonly onChangeStatus?: (status: TColorStatus) => void;
  readonly toggleActionsOpen?: () => void;
};

export const ColorStatus = ({
  name = 'draft',
  selected = false,
  onChangeStatus = noop,
  toggleActionsOpen = noop,
}: ColorStatusProps): ReturnType<FC> => {
  return (
    <button
      css={[
        selected &&
          css({
            backgroundColor: transparency(statusColors[name], normalOpacity)
              .rgba,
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
