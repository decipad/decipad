import { css } from '@emotion/react';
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

const statusIcon = css({
  position: 'fixed',
  marginLeft: '6px',
  marginTop: '12px',
  width: '5px',
  height: '5px',
  background: '#A5FE1F',
  boxShadow: '0px 0px 0px 3px rgba(165, 254, 31, 0.2)',
});

const linkStyles = css({
  textDecoration: 'none',
});

interface CustomMenuItemProps
  extends Omit<ComponentProps<typeof MenuItem>, 'children'> {
  description?: string;
  title: string;
  to?: string;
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
              marginLeft: '16px',
              '*:first-child': {
                paddingTop: '0px',
                paddingBottom: '0px'
              },
            }
          : {
              marginLeft: '16px',
            }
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
      <div css={statusIcon}></div>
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
