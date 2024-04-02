import { Prettify } from '@decipad/utils';
import { css } from '@emotion/react';
import { Edit, Trash } from 'libs/ui/src/icons';
import { cssVar, p12Regular, p14Medium } from 'libs/ui/src/primitives';
import { FC, ReactNode } from 'react';

type IntegrationItemProps = Readonly<{
  icon: ReactNode;
  title: string;
  description: string;

  onClick: () => void;
}>;

export const IntegrationItem: FC<IntegrationItemProps> = ({
  icon,
  title,
  description,
  onClick,
}) => (
  <div css={IntegrationItemStyled} onClick={onClick}>
    <div css={IntegrationItemIconWrapper}>{icon}</div>
    <div css={IntegrationItemTextAndActions}>
      <div>
        <p css={p14Medium}>{title}</p>
        <p css={p12Regular}>{description}</p>
      </div>
    </div>
  </div>
);

type IntegrationActionItemProps = Prettify<
  IntegrationItemProps & { onEdit: () => void; onDelete: () => void }
>;

export const IntegrationActionItem: FC<IntegrationActionItemProps> = ({
  icon,
  title,
  description,
  onEdit,
  onDelete,
}) => (
  <div css={IntegrationActionItemStyled}>
    <div css={IntegrationItemIconWrapper}>{icon}</div>
    <div css={IntegrationItemTextAndActions}>
      <div>
        <p css={p14Medium}>{title}</p>
        <p css={p12Regular}>{description}</p>
      </div>
      <div>
        <div onClick={onEdit}>
          <Edit />
        </div>
        <div onClick={onDelete}>
          <Trash />
        </div>
      </div>
    </div>
  </div>
);

const IntegrationItemCSS = css({
  display: 'flex',
  padding: '8px',
  alignItems: 'center',
  gap: '12px',

  borderRadius: '8px',
  border: `1px solid ${cssVar('borderSubdued')}`,
});

const IntegrationItemIconWrapper = css({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  flexShrink: 0,

  width: '40px',
  height: '40px',

  padding: '10px',

  backgroundColor: cssVar('iconBackground'),
  borderRadius: '8px',
});

const IntegrationItemTextAndActions = css({
  display: 'flex',
  width: '100%',

  'div:first-of-type': {
    width: '100%',
    flexDirection: 'column',
    gap: '4px',

    'p:last-of-type': {
      color: cssVar('textSubdued'),
    },
  },

  'div:last-of-type': {
    display: 'flex',
    marginLeft: 'auto',

    div: {
      padding: '6px',
      borderRadius: '4px',
      transition: 'all 0.2s ease-out',
      cursor: 'pointer',
    },

    'div:hover': {
      backgroundColor: cssVar('backgroundAccent'),
    },

    svg: {
      width: '16px',
      height: '16px',
    },
  },
});

const IntegrationItemStyled = css(IntegrationItemCSS, {
  cursor: 'pointer',
  transition: 'all 0.2s ease-out',

  ':hover': {
    backgroundColor: cssVar('iconBackground'),
  },
});
const IntegrationActionItemStyled = css(IntegrationItemCSS);
