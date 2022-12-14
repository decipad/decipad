import { css } from '@emotion/react';
import { FC } from 'react';
import { useDrag } from 'react-dnd';
import { Dot } from '../../atoms';
import {
  statusColors,
  TColorStatus,
} from '../../atoms/ColorStatus/ColorStatus';
import * as icons from '../../icons';
import { cssVar, offBlack, setCssVar, transparency } from '../../primitives';
import {
  AvailableSwatchColor,
  baseSwatches,
  DNDItemTypes,
  UserIconKey,
} from '../../utils';

export interface NotebookIconProps {
  readonly icon: UserIconKey;
  readonly color?: AvailableSwatchColor;
  readonly status?: TColorStatus;
}

export const NotebookIcon = ({
  icon,
  color = 'Catskill',
  status = 'No Status',
}: NotebookIconProps): ReturnType<FC> => {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: DNDItemTypes.ICON,
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
    }),
  }));

  const Icon = icons[icon];

  return (
    <div
      ref={drag}
      css={[
        notebookIconStyles,
        { backgroundColor: baseSwatches[color].hex },
        isDragging && notebookIconGrabbingStyles,
      ]}
    >
      <Dot
        left={26}
        top={12}
        visible={status !== 'No Status'}
        color={statusColors[status]}
      >
        <Icon />
      </Dot>
    </div>
  );
};

const notebookIconGrabbingStyles = css({
  cursor: 'grabbing',
  backgroundColor: cssVar('backgroundColor'),
});

const notebookIconStyles = css({
  gridArea: 'icon',
  height: '32px',
  width: '32px',
  cursor: 'move',

  display: 'grid',
  placeItems: 'center',
  justifyContent: 'center',
  alignContent: 'center',
  gridTemplateColumns: '18px',

  '> svg': {
    height: '18px',
    width: '18px',
  },

  border: `1px solid ${cssVar('strongHighlightColor')}`,
  borderRadius: '4px',
  backgroundColor: cssVar('backgroundColor'),
  ...setCssVar('currentTextColor', cssVar('iconColorDark')),

  boxShadow: `0px 2px 24px -4px ${transparency(offBlack, 0.08).rgba}`,
});
