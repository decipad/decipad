/* eslint decipad/css-prop-named-variable: 0 */
import { AnimatedIcon } from '@decipad/ui';
import { noop } from '@decipad/utils';
import { CSSObject, css } from '@emotion/react';
import { FC, ReactNode, useEffect, useState } from 'react';
import { Refresh } from '../../icons';
import { black, cssVar, p13Medium, transparency } from '../../primitives';
import { Anchor, TextChildren } from '../../utils';
import { useEventNoEffect } from '../../utils/useEventNoEffect';

type IconButtonProps = {
  readonly text?: TextChildren;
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
  readonly disabled?: boolean;
  readonly onClick?: () => void;
  readonly animateIcon?: boolean;
  readonly variantHover?: boolean;
  readonly notSelectedLook?: boolean;
  readonly customStyles?: CSSObject;
  readonly isHidden?: boolean;
  readonly testId?: string;
};

export const TextAndIconButton = ({
  children,
  text = '',
  href,
  color,
  onClick,
  size = 'fit',
  iconPosition = 'right',
  animateIcon = false,
  variantHover = false,
  notSelectedLook = false,
  disabled = false,
  customStyles,
  testId = undefined,
  isHidden = false,
}: IconButtonProps): ReturnType<FC> => {
  const onButtonClick = useEventNoEffect(disabled ? noop : onClick);
  const [animated, setAnimated] = useState(false);
  const [currentColor, setCurrentColor] = useState(color);
  const [currentIcon, setCurrentIcon] = useState(children);

  useEffect(() => setCurrentIcon(children), [children]);

  const textElement = (
    <span
      data-testid={`text-icon-button:${text}`}
      css={[
        isHidden && { opacity: 0.5 },
        buttonTextStyles(size, notSelectedLook),
        notSelectedLook && { color: cssVar('weakerTextColor') },
      ]}
    >
      {text}
    </span>
  );

  const iconElement = currentIcon && (
    <AnimatedIcon icon={currentIcon} animated={animated} size={size} />
  );
  const buttonStyles = css([
    styles(size, variantHover),
    { cursor: 'pointer' },
    animateIcon
      ? [
          currentColor === 'blue' && blueBackgroundStyles(disabled),
          currentColor === 'red' && redBackgroundStyles(disabled),
          currentColor === 'transparent' &&
            transparentBackgroundStyles(disabled),
          currentColor === 'grey' && greyBackgroundStyles(disabled),
          currentColor === 'brand' && brandBackgroundStyles(disabled),
        ]
      : [
          color === 'blue' && blueBackgroundStyles(disabled),
          color === 'red' && redBackgroundStyles(disabled),
          color === 'transparent' && transparentBackgroundStyles(disabled),
          color === 'grey' && greyBackgroundStyles(disabled),
          color === 'brand' && brandBackgroundStyles(disabled),
          customStyles,
        ],
  ]);
  return (
    <div css={wrapperStyles} contentEditable={false}>
      {onClick ? (
        <button
          css={buttonStyles}
          data-testid={testId}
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
              {text && textElement}
            </>
          ) : (
            <>
              {text && textElement}
              {iconElement}
            </>
          )}
        </button>
      ) : (
        <Anchor href={disabled ? '' : href} css={buttonStyles}>
          {iconPosition === 'left' ? iconElement : null}
          {text && textElement}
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

const blueBackgroundStyles = (_disabled: boolean) =>
  css({
    backgroundColor: cssVar('weakerSlashIconColor'),
    border: `solid 1px ${transparency(black, 0.08).rgba}`,

    ':hover, :focus': {
      backgroundColor: cssVar('weakSlashIconColor'),
    },
  });

const redBackgroundStyles = (_disabled: boolean) =>
  css({
    backgroundColor: cssVar('buttonDangerLight'),
    border: `solid 1px ${transparency(black, 0.08).rgba}`,

    ':hover, :focus': {
      backgroundColor: cssVar('buttonDangerHeavy'),
    },
  });

const transparentBackgroundStyles = (_disabled: boolean) =>
  css({
    backgroundColor: 'transparent',
    border: `solid 1px transparent`,

    ':hover, :focus': {
      backgroundColor: 'transparent',
    },
  });

const greyBackgroundStyles = (disabled: boolean) =>
  css({
    backgroundColor: cssVar(
      disabled ? 'highlightColor' : 'strongHighlightColor'
    ),
    border: `solid 1px ${transparency(black, 0.08).rgba}`,

    ':hover, :focus': {
      backgroundColor: cssVar(
        disabled ? 'highlightColor' : 'strongHighlightColor'
      ),
    },
  });

const brandBackgroundStyles = (disabled: boolean) =>
  css({
    color: cssVar(disabled ? 'buttonBrandDisabledText' : 'buttonBrandText'),
    backgroundColor: cssVar(
      disabled ? 'buttonBrandDisabledBackground' : 'buttonBrandBackground'
    ),
    border: `solid 1px transparent`,

    ':hover, :focus': {
      backgroundColor: cssVar(
        disabled ? 'buttonBrandDisabledBackground' : 'buttonBrandHover'
      ),
    },
  });
