import { css } from '@emotion/react';
import { ComponentProps, useCallback } from 'react';
import { Link, MenuItem, MenuSeparator } from '../../atoms';
import { HelpButton, MenuList } from '../../molecules';
import { p12Regular, p14Medium, setCssVar } from '../../primitives';
import { hideOnPrint } from '../../styles/editor-layout';

const menuItemWrapperStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '6px',
  textDecoration: 'none',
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
}: CustomMenuItemProps) => {
  const followLink = useCallback(() => {
    if (to) {
      window.location.href = to;
    }
  }, [to]);

  const children = (
    <div css={menuItemWrapperStyles}>
      <span css={p14Medium}>{title}</span>
      {description !== undefined && (
        <small css={menuItemSmallTextStyles}>{description}</small>
      )}
    </div>
  );
  return (
    <MenuItem onSelect={onSelect ?? followLink}>
      {to !== undefined ? (
        <Link css={linkStyles} href={to}>
          {children}
        </Link>
      ) : (
        children
      )}
    </MenuItem>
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
        to={docsUrl}
        title="Help Center"
        description="Documentation and tutorials"
      />
      <CustomMenuItem
        onSelect={onSelectSupport}
        title="Contact Support"
        description="Chat with the team"
      />
      <CustomMenuItem
        to={discordUrl}
        title="Join us on Discord"
        description="Ask or share in the community"
      />
      <MenuSeparator />
      <MenuItem onSelect={onSelectFeedback}>
        <span css={p14Medium}>Share feedback</span>
      </MenuItem>
    </MenuList>
  );
};
