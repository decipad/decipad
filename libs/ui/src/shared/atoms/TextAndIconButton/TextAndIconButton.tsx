/* eslint decipad/css-prop-named-variable: 0 */
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { FC, MouseEvent, ReactNode, useCallback, useState } from 'react';
import {
  black,
  componentCssVars,
  cssVar,
  p12Medium,
  p13Medium,
  transparency,
} from '../../../primitives';
import { Anchor, TextChildren, sanitizeInput } from '../../../utils';
import { useEventNoEffect } from '../../../utils/useEventNoEffect';
import { Spinner } from '../Spinner/Spinner';

type Color =
  | 'default'
  | 'blue'
  | 'transparent'
  | 'transparent-green'
  | 'red'
  | 'grey'
  | 'brand'
  | 'black';
type IconButtonProps = {
  readonly text?: TextChildren;
  readonly children?: ReactNode;
  readonly color?: Color;
  readonly iconPosition?: 'left' | 'right';
  readonly size?: 'fit' | 'normal';
  readonly href?: string;
  readonly disabled?: boolean;
  readonly onClick?: () => void;
  readonly animateIcon?: boolean;
  readonly variantHover?: boolean;
  readonly notSelectedLook?: boolean;
};

// eslint-disable-next-line complexity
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
}: IconButtonProps): ReturnType<FC> => {
  const onButtonClick = useEventNoEffect(disabled ? noop : onClick);
  const [animated, setAnimated] = useState(false);

  const textElement = (
    <span
      data-testid={`text-icon-button:${text}`}
      css={buttonTextStyles(notSelectedLook, color)}
    >
      {text}
    </span>
  );

  const iconElement = animated ? <Spinner /> : children;

  const buttonStyles = css([
    styles(size, variantHover),
    { cursor: 'pointer' },
    [
      color === 'blue' && blueBackgroundStyles(disabled),
      color === 'red' && redBackgroundStyles(disabled),
      color === 'black' && blackBackgroundStyles(disabled),
      color === 'transparent' && transparentBackgroundStyles(disabled),
      color === 'transparent-green' &&
        transparentGreenBackgroundStyles(disabled),
      color === 'grey' && greyBackgroundStyles(disabled),
      color === 'brand' && brandBackgroundStyles(disabled),
    ].filter(Boolean),
  ]);

  const onInternalButtonClick = useCallback(
    (ev: MouseEvent) => {
      if (animateIcon) {
        setAnimated(true);
        setTimeout(() => {
          setAnimated(false);
        }, 5000);
      }
      onButtonClick(ev);
    },
    [animateIcon, onButtonClick]
  );

  const safeUrl =
    href &&
    sanitizeInput({ input: href || '', isURL: true, allowRelativeURLs: true });

  return (
    <div css={wrapperStyles} contentEditable={false}>
      {onClick ? (
        <button css={buttonStyles} onClick={onInternalButtonClick}>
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
        <Anchor href={disabled ? undefined : safeUrl} css={buttonStyles}>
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
  height: '100%',
};

const styles = (size: 'fit' | 'normal', variantHover: boolean) =>
  css([
    {
      height: '100%',
      borderRadius: '6px',
      border: `1px solid ${cssVar('borderDefault')}`,
      backgroundColor: cssVar('backgroundSubdued'),

      ':hover, :focus': {
        backgroundColor: cssVar('backgroundHeavy'),
      },
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      padding: '4px',
    },
    size === 'normal' && { height: 32, padding: 14 },
    variantHover && {
      ':hover, :focus': {
        backgroundColor: cssVar('backgroundSubdued'),
      },
      ':hover': {
        color: cssVar('textDefault'),
      },
    },
  ]);

const buttonTextStyles = (notSelectedLook: boolean, color?: Color) =>
  css(
    p12Medium, // <--- need to override this in black
    [
      {
        color: color === 'black' ? 'white' : cssVar('textDefault'),
        whiteSpace: 'nowrap',
        // Top padding here to align text with icon.
        padding: '1px 4px 0 4px',
      },
      notSelectedLook && {
        ':hover': {
          color: cssVar('textHeavy'),
        },
      },
    ]
  );

const blueBackgroundStyles = (_disabled: boolean) =>
  css({
    backgroundColor: componentCssVars('WeakerSlashIconColor'),
    border: `solid 1px ${transparency(black, 0.08).rgba}`,

    ':hover, :focus': {
      backgroundColor: componentCssVars('WeakSlashIconColor'),
    },
  });

const redBackgroundStyles = (_disabled: boolean) =>
  css(p13Medium, {
    backgroundColor: cssVar('stateDangerBackground'),
    border: `solid 1px ${transparency(black, 0.08).rgba}`,

    ':hover, :focus': {
      backgroundColor: cssVar('stateDangerIconBackground'),
    },
  });

const blackBackgroundStyles = (_disabled: boolean) =>
  css(p13Medium, {
    backgroundColor: componentCssVars('ButtonSecondaryDefaultBackground'),
    color: componentCssVars('ButtonSecondaryDefaultText'),
    border: `solid 1px ${transparency(black, 0.08).rgba}`,
    ':hover, :focus': {
      backgroundColor: componentCssVars('ButtonSecondaryHoverBackground'),
      color: componentCssVars('ButtonSecondaryHoverText'),
    },
  });

const transparentBackgroundStyles = (_disabled: boolean) =>
  css(p13Medium, {
    backgroundColor: 'transparent',
    border: `solid 1px transparent`,

    ':hover, :focus': {
      backgroundColor: 'transparent',
    },
  });

const transparentGreenBackgroundStyles = (_disabled: boolean) =>
  css(p13Medium, {
    backgroundColor: 'transparent',
    border: `solid 1px transparent`,
    color: componentCssVars('AiTextColor'),

    span: {
      color: componentCssVars('AiTextColor'),
    },
    svg: {
      fill: componentCssVars('AiTextColor'),
    },
    ':hover, :focus': {
      backgroundColor: 'transparent',
    },
  });

const greyBackgroundStyles = (disabled: boolean) =>
  css(p13Medium, {
    backgroundColor: cssVar(
      disabled ? 'backgroundSubdued' : 'backgroundDefault'
    ),
    border: `solid 1px ${transparency(black, 0.08).rgba}`,

    ':hover, :focus': {
      backgroundColor: cssVar(
        disabled ? 'backgroundSubdued' : 'backgroundDefault'
      ),
    },
  });

const brandBackgroundStyles = (disabled: boolean) =>
  css(p13Medium, {
    backgroundColor: componentCssVars(
      disabled
        ? 'ButtonPrimaryDisabledBackground'
        : 'ButtonPrimaryDefaultBackground'
    ),
    border: `solid 1px transparent`,

    ':hover, :focus': {
      backgroundColor: componentCssVars(
        disabled
          ? 'ButtonPrimaryDisabledBackground'
          : 'ButtonPrimaryHoverBackground'
      ),
    },

    span: {
      color: componentCssVars(
        disabled ? 'ButtonPrimaryDisabledText' : 'ButtonPrimaryDefaultText'
      ),
    },
  });
