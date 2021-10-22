import { css } from '@emotion/react';
import Tippy from '@tippyjs/react';
import { FC } from 'react';
import { p12Bold, p12Regular, white } from '../../primitives';

export interface PadTopbarTooltipProps {
  children: JSX.Element;
  name: string;
  permission: string;
  visible?: boolean;
}

/**
 * The Tooltip's container styles, it aligns all text in the center.
 */
const tooltipContentStyles = css({
  textAlign: 'center',
});

/**
 * The user name element styles, it changes the default black color of p12Bold to white.
 */
const userNameStyles = css(p12Bold, {
  color: white.rgb,
});

/**
 * The user permission element styles.
 */
const permissionStyles = css(p12Regular, {
  opacity: 0.5,
  marginTop: '3px',
  color: white.rgb,
});

/**
 * This component renders a tooltip on it's children with the deci theme.
 * @param {string} name - The name of the user.
 * @param {string} permission - The user's current permission to the pad.
 * @param {JSX} children - React component to render the avatars.
 * @param {boolean} visible - initially render the tooltip or not, useful in testing.
 */
export const PadTopbarTooltip = ({
  children,
  name,
  permission,
  visible = undefined,
}: PadTopbarTooltipProps): ReturnType<FC> => {
  return (
    <Tippy
      key={name}
      theme="deci"
      visible={visible}
      content={
        <div css={tooltipContentStyles}>
          <h2 css={userNameStyles}>{name}</h2>
          <p css={permissionStyles}>{permission}</p>
        </div>
      }
    >
      {children}
    </Tippy>
  );
};
