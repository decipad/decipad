import { FC, ReactNode } from 'react';
import { css } from '@emotion/react';
import { cssVar, p13Bold, p13Regular } from '../../primitives';

interface SelectIntegrationProps {
  integrations: Array<{
    icon: ReactNode;
    title: string;
    description: string;
    onClick: () => void;
  }>;
}

export const SelectIntegration: FC<SelectIntegrationProps> = ({
  integrations,
}) => (
  <div css={mainStyles}>
    {integrations.map((i) => (
      <button
        type="button"
        key={i.title}
        css={childrenStyles}
        onClick={i.onClick}
      >
        <div>{i.icon}</div>
        <span css={p13Bold}>{i.title}</span>
        <span css={p13Regular}>{i.description}</span>
      </button>
    ))}
  </div>
);

const mainStyles = css({
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  gap: '12px',
});

const childrenStyles = css({
  width: '100%',
  height: '42px',
  borderRadius: '6px',
  backgroundColor: cssVar('highlightColor'),
  display: 'flex',
  gap: '12px',
  alignItems: 'center',
  padding: '12px 16px',
  cursor: 'pointer',

  img: {
    objectFit: 'contain',
  },

  div: {
    width: '18px',
    maxWidth: '18px',
    display: 'grid',
    alignItems: 'center',
  },

  span: {
    color: cssVar('normalTextColor'),
  },
});
