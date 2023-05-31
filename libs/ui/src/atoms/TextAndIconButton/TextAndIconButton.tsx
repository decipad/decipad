/* eslint decipad/css-prop-named-variable: 0 */
import { css } from '@emotion/react';
import { FC, ReactNode, useState } from 'react';
import { Refresh } from '../../icons';
import {
  black,
  cssVar,
  p13Medium,
  rotation,
  setCssVar,
  transparency,
} from '../../primitives';
import { Anchor, TextChildren } from '../../utils';
import { useEventNoEffect } from '../../utils/useEventNoEffect';

type IconButtonProps = {
  readonly text: TextChildren;
  readonly children?: ReactNode;
  readonly color?:
    | 'default'
    | 'blue'
    | 'transparent'
    | 'red'
    | 'grey'
    | 'brand';
  readonly iconPosition?: 'left' | 'right';
  readonly size?: 'fit' | 'normal';
  readonly href?: string;
  readonly onClick?: () => void;
  readonly animateIcon?: boolean;
  readonly variantHover?: boolean;
  readonly notSelectedLook?: boolean;
};

export const TextAndIconButton = ({
  children,
  text,
  href,
  color,
  onClick,
  size = 'fit',
  iconPosition = 'right',
  animateIcon = false,
  variantHover = false,
  notSelectedLook = false,
}: IconButtonProps): ReturnType<FC> => {
  const onButtonClick = useEventNoEffect(onClick);
  const [animated, setAnimated] = useState(false);
  const [currentColor, setCurrentColor] = useState(color);
  const [currentIcon, setCurrentIcon] = useState(children);

  const textElement = (
    <span
      css={[
        buttonTextStyles(size, notSelectedLook),
        notSelectedLook && { color: cssVar('weakerTextColor') },
      ]}
    >
      {text}
    </span>
  );
  const iconElement = currentIcon && (
    <span
      css={[
        iconStyles(size),
        animated && {
          animationName: rotation,
          animationDuration: '1s',
          animationIterationCount: 'infinite',
          animationTimingFunction: 'linear',
          animationPlayState: 'running',
        },
      ]}
    >
      {currentIcon}
    </span>
  );
  const buttonStyles = css([
    styles(size, variantHover),
    { cursor: 'pointer' },
    animateIcon
      ? [
          currentColor === 'blue' && blueBackgroundStyles,
          currentColor === 'red' && redBackgroundStyles,
          currentColor === 'transparent' && transparentBackgroundStyles,
          currentColor === 'grey' && greyBackgroundStyles,
          currentColor === 'brand' && brandBackgroundStyles,
        ]
      : [
          color === 'blue' && blueBackgroundStyles,
          color === 'red' && redBackgroundStyles,
          color === 'transparent' && transparentBackgroundStyles,
          color === 'grey' && greyBackgroundStyles,
          color === 'brand' && brandBackgroundStyles,
        ],
  ]);
  return (
    <div css={wrapperStyles} contentEditable={false}>
      {onClick ? (
        <button
          css={buttonStyles}
          onClick={(ev) => {
            if (animateIcon) {
              setAnimated(true);
              setCurrentColor('default');
              setCurrentIcon(<Refresh />);
              setTimeout(() => {
                setAnimated(false);
                setCurrentColor(color);
                setCurrentIcon(children);
              }, 5000);
            }
            onButtonClick(ev);
          }}
        >
          {iconPosition === 'left' ? (
            <>
              {iconElement}
              {textElement}
            </>
          ) : (
            <>
              {textElement}
              {iconElement}
            </>
          )}
        </button>
      ) : (
        <Anchor href={href} css={buttonStyles}>
          {iconPosition === 'left' ? iconElement : null}
          {textElement}
          {iconPosition === 'right' ? iconElement : null}
        </Anchor>
      )}
    </div>
  );
};

const wrapperStyles = {
  display: 'inline-block',
};

const styles = (size: 'fit' | 'normal', variantHover: boolean) =>
  css([
    {
      borderRadius: '6px',
      border: `1px solid ${cssVar('borderColor')}`,
      backgroundColor: cssVar('tintedBackgroundColor'),

      ':hover, :focus': {
        backgroundColor: cssVar('strongHighlightColor'),
      },
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      padding: '4px',
    },
    size === 'normal' && { height: 32, padding: 14 },
    variantHover && {
      ':hover, :focus': {
        backgroundColor: cssVar('tintedBackgroundColor'),
      },
      ':hover': {
        color: cssVar('normalTextColor'),
      },
    },
  ]);

const buttonTextStyles = (size: 'fit' | 'normal', notSelectedLook: boolean) =>
  css([
    p13Medium,
    {
      whiteSpace: 'nowrap',
      padding: '0 4px',
    },
    size === 'normal' &&
      !notSelectedLook && {
        color: cssVar('strongTextColor'), // used in integration tabs
      },
    notSelectedLook && {
      ':hover': {
        color: cssVar('strongTextColor'),
      },
    },
  ]);

const blueBackgroundStyles = css({
  backgroundColor: cssVar('weakerSlashIconColor'),
  border: `solid 1px ${transparency(black, 0.08).rgba}`,

  ':hover, :focus': {
    backgroundColor: cssVar('weakSlashIconColor'),
  },
});

const redBackgroundStyles = css({
  backgroundColor: cssVar('buttonDangerLight'),
  border: `solid 1px ${transparency(black, 0.08).rgba}`,

  ':hover, :focus': {
    backgroundColor: cssVar('buttonDangerHeavy'),
  },
});

const transparentBackgroundStyles = css({
  backgroundColor: 'transparent',
  border: `solid 1px transparent`,

  ':hover, :focus': {
    backgroundColor: 'transparent',
  },
});

const greyBackgroundStyles = css({
  backgroundColor: cssVar('strongHighlightColor'),
  border: `solid 1px ${transparency(black, 0.08).rgba}`,

  ':hover, :focus': {
    backgroundColor: cssVar('strongHighlightColor'),
  },
});

const brandBackgroundStyles = css({
  backgroundColor: cssVar('buttonBrandBackground'),
  ...setCssVar('currentTextColor', cssVar('buttonBrandText')),
  border: `solid 1px transparent`,

  ':hover, :focus': {
    backgroundColor: cssVar('buttonBrandHover'),
  },
});

const iconStyles = (size: 'fit' | 'normal') =>
  css([
    {
      width: '12px',
    },
    size === 'normal' && {
      width: '16px',
    },
  ]);
