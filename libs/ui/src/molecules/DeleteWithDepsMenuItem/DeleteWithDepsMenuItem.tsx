import { BlocksInUseInformation } from '@decipad/computer';
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { FC, useCallback } from 'react';
import { MenuItem, Tooltip } from '../../atoms';
import { Delete } from '../../icons';
import {
  animationTwoColours,
  antiwiggle,
  cssVar,
  p12Medium,
  wiggle,
} from '../../primitives';

interface DeleteWithDepsMenuItemProps {
  readonly blockInfo: BlocksInUseInformation;
}

export const DeleteWithDepsMenuItem: FC<DeleteWithDepsMenuItemProps> = ({
  blockInfo,
}) => {
  const nextBlockIdToFix = blockInfo.usedInBlockId[0];
  const blocksAffected = blockInfo.usedInBlockId.length;

  const onClick = useCallback(
    (ev: MouseEvent) => {
      const scaleUp = [
        {
          boxShadow: `inset 0 0 0 10px ${cssVar(
            'mutationAnimationColor'
          )}, 0 0 0 10px ${cssVar('mutationAnimationColor')}`,
          zIndex: 999,
        },
        {
          boxShadow: undefined,
          zIndex: 1,
        },
        { zIndex: 'unset' },
      ];
      const scaleTime = {
        duration: 1500,
        iterations: 1,
      };
      if (typeof nextBlockIdToFix === 'string') {
        const el = document.getElementById(nextBlockIdToFix);
        el?.animate(scaleUp, scaleTime);
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el?.focus();
        ev.preventDefault();
        ev.stopPropagation();
      }
    },
    [nextBlockIdToFix]
  );

  return (
    <MenuItem icon={<Delete color="weak" />} disabled onSelect={noop}>
      <div css={deleteWithDepsWrapperStyles}>
        <span>Delete</span>
        <Tooltip
          trigger={
            <a
              href={`#${nextBlockIdToFix}`}
              css={deleteWithDepsMenuItemStyles}
              onClick={onClick}
            >
              {blocksAffected}
            </a>
          }
        >
          <p>
            Cannot delete because this value <br /> is used in {blocksAffected}{' '}
            other places.
          </p>
          <p css={css({ display: 'inline-flex', marginRight: 'auto' })}>
            <span>Click on</span>
            <span css={[deleteWithDepsMenuItemStyles, { margin: '0 4px' }]}>
              {blocksAffected}
            </span>
            <span>to fix &rarr;</span>
          </p>
        </Tooltip>
      </div>
    </MenuItem>
  );
};

const deleteWithDepsMenuItemStyles = css(p12Medium, {
  borderRadius: 4,
  backgroundColor: cssVar('notebookStateDangerLight'),
  color: cssVar('notebookStateDangerHeavy'),
  border: `1px solid ${cssVar('notebookStateDangerHeavy')}`,
  cursor: 'pointer',
  width: 17,
  height: 17,
  textAlign: 'center',
  ':hover': {
    animation: `${antiwiggle} 0.5s ease-in-out,
${animationTwoColours(
  'background-color',
  cssVar('notebookStateDangerLight'),
  cssVar('notebookStateWarningLight')
)} 0.5s ease-in-out`,
  },

  ':hover:after': {
    backgroundColor: 'blue',
    animation: `${wiggle} 0.5s ease-in-out`,
  },
});

const deleteWithDepsWrapperStyles = css({
  color: cssVar('weakerTextColor'),
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
});
