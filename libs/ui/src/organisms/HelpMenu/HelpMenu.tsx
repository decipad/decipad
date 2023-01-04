import { css, keyframes } from '@emotion/react';
import { ComponentProps, useCallback } from 'react';
import { Link, MenuItem, MenuSeparator } from '../../atoms';
import { HelpButton, MenuList } from '../../molecules';
import { p12Regular, p14Medium, setCssVar } from '../../primitives';
import { hideOnPrint } from '../../styles/editor-layout';

const menuItemWrapperStyles = css({
  display: 'flex',
  flexDirection: 'row',
  gap: '6px',
  textDecoration: 'none',
  minWidth: '160px',
  padding: '0px',
});

const menuItemSmallTextStyles = css(
  p12Regular,
  setCssVar('normalTextColor', 'weakerTextColor')
);

const helpMenuStyles = css({
  position: 'fixed',
  bottom: '16px',
  right: '16px',
  zIndex: 2,
});

const pulse = keyframes`
  0% {
    box-shadow: 0 0 0 0 rgba(165, 254, 31, 0.6);
  }
  70% {
    box-shadow: 0 0 0 4px rgba(165, 254, 31, 0);
  }
  100% {
    box-shadow: 0 0 0 0px rgba(165, 254, 31, 0);
  }
`;

const statusIcon = css`
  display: flex;
  flex-direction: row;
  margin-left: 3px;
  margin-top: 6px;
  margin-right: 3px;
  width: 5px;
  height: 5px;
  background: #a5fe1f;
  box-shadow: 0px 0px 0px 3px rgba(165, 254, 31, 0.2);
  border-radius: 50%;
  animation: ${pulse} 1.5s ease infinite;
`;

const linkStyles = css({
  textDecoration: 'none',
});

interface CustomMenuItemProps
  extends Omit<ComponentProps<typeof MenuItem>, 'children'> {
  description?: string;
  title: string;
  to?: string;
  chat?: boolean;
}

const CustomMenuItem = ({
  description,
  onSelect,
  title,
  to,
  chat,
}: CustomMenuItemProps) => {
  const followLink = useCallback(() => {
    if (to) {
      window.location.href = to;
    }
  }, [to]);

  const children = (
    <div css={menuItemWrapperStyles}>
      {chat && <div css={statusIcon}></div>}
      <span css={{ display: 'flex', flexDirection: 'column' }}>
        <span css={p14Medium}>{title}</span>
        {description !== undefined && (
          <small css={menuItemSmallTextStyles}>{description}</small>
        )}
      </span>
    </div>
  );
  return (
    <div
      css={
        chat
          ? {
              '*:first-child': {
                paddingTop: '0px',
                paddingBottom: '0px',
              },
            }
          : { marginLeft: '16px' }
      }
    >
      <MenuItem onSelect={onSelect ?? followLink}>
        {to !== undefined ? (
          <Link css={linkStyles} href={to}>
            {children}
          </Link>
        ) : (
          children
        )}
      </MenuItem>
    </div>
  );
};

interface HelpMenuProps {
  readonly discordUrl?: string;
  readonly docsUrl?: string;
  readonly onSelectFeedback?: () => void;
  readonly onSelectSupport?: () => void;
}

export const HelpMenu = ({
  discordUrl,
  docsUrl,
  onSelectSupport,
  onSelectFeedback,
}: HelpMenuProps) => {
  return (
    <MenuList
      root
      dropdown
      trigger={
        <div css={[helpMenuStyles, hideOnPrint]}>
          <HelpButton />
        </div>
      }
      align="end"
      sideOffset={8}
    >
      <CustomMenuItem
        onSelect={onSelectSupport}
        title="Contact Live Support"
        description="Chat with our team"
        chat
      />
      <MenuSeparator />
      <CustomMenuItem to={docsUrl} title="Docs & Examples" />
      <CustomMenuItem onSelect={onSelectFeedback} title="Share Feedback" />
      <CustomMenuItem to={discordUrl} title="Join Discord" />
    </MenuList>
  );
};
