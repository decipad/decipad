import { css } from '@emotion/react';
import { FC, ReactNode } from 'react';
import { cssVar } from '../../primitives';
import { Anchor, TextChildren } from '../../utils';

const wrapperStyles = {
  display: 'inline-block',
};

const styles = (hasText: boolean = false) =>
  css({
    borderRadius: '100vmax',
    backgroundColor: cssVar('highlightColor'),

    ':hover, :focus': {
      backgroundColor: cssVar('strongHighlightColor'),
    },
    display: hasText ? 'flex' : 'inline-block',
  });

const buttonTextStyles = css({
  whiteSpace: 'nowrap',
});

const roundedSquareStyles = css({
  borderRadius: '6px',
});

const iconStyles = css({
  display: 'flex',
  flexDirection: 'column',

  minWidth: '16px',
  minHeight: '16px',
  maxWidth: '32px',
  maxHeight: '32px',

  padding: `20%`,
});

type IconButtonProps = {
  readonly children: ReactNode;
  readonly roundedSquare?: boolean;
  readonly text?: TextChildren;
} & (
  | {
      readonly href: string;
      readonly onClick?: undefined;
    }
  | {
      readonly onClick: () => void;
      readonly href?: undefined;
    }
);

export const IconButton = ({
  children,
  roundedSquare = false,
  text,
  onClick,
  href,
}: IconButtonProps): ReturnType<FC> => {
  const t = text && <span css={buttonTextStyles}>{text}</span>;
  return (
    <div css={wrapperStyles}>
      {onClick ? (
        <button
          css={[styles(!!t), roundedSquare && roundedSquareStyles]}
          onClick={(event) => {
            event.preventDefault();
            onClick();
          }}
        >
          {t}
          <span css={iconStyles}>{children}</span>
        </button>
      ) : (
        <Anchor
          href={href}
          css={css([styles(!!t), roundedSquare && roundedSquareStyles])}
        >
          {t}
          <span css={iconStyles}>{children}</span>
        </Anchor>
      )}
    </div>
  );
};
