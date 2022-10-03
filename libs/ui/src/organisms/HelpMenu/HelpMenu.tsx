import { css } from '@emotion/react';
import { ComponentProps } from 'react';
import { HelpButton, MenuItem, MenuSeparator } from '../../atoms';
import { MenuList } from '../../molecules';
import { p12Regular, p14Medium, setCssVar } from '../../primitives';

const triggerStyles = css({
  position: 'fixed',
  bottom: '16px',
  right: '16px',
});

interface CustomMenuItemProps
  extends Omit<ComponentProps<typeof MenuItem>, 'children'> {
  description: string;
  title: string;
}

const CustomMenuItem = ({
  description,
  onSelect,
  title,
}: CustomMenuItemProps) => (
  <MenuItem onSelect={onSelect}>
    <div css={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <span css={p14Medium}>{title}</span>
      <small
        css={[p12Regular, setCssVar('normalTextColor', 'weakerTextColor')]}
      >
        {description}
      </small>
    </div>
  </MenuItem>
);

interface HelpMenuProps {
  readonly onSelectHelp?: () => void;
  readonly onSelectSupport?: () => void;
  readonly onSelectDiscord?: () => void;
  readonly onSelectFeedback?: () => void;
  readonly onSelectFeature?: () => void;
}

export const HelpMenu = ({
  onSelectHelp,
  onSelectSupport,
  onSelectDiscord,
  onSelectFeedback,
  onSelectFeature,
}: HelpMenuProps) => {
  return (
    <MenuList
      root
      dropdown
      trigger={
        <div css={triggerStyles}>
          <HelpButton />
        </div>
      }
      align="end"
      sideOffset={8}
    >
      <CustomMenuItem
        onSelect={onSelectHelp}
        title="Help content"
        description="Explore the Decipad Docs"
      />
      <CustomMenuItem
        onSelect={onSelectSupport}
        title="Contact Support"
        description="Contact us by email or chat"
      />
      <CustomMenuItem
        onSelect={onSelectDiscord}
        title="Join us on Discord"
        description="Ask or share in the community"
      />
      <MenuSeparator />
      <MenuItem onSelect={onSelectFeedback}>Submit feedback</MenuItem>
      <MenuItem onSelect={onSelectFeature}>Request a feature</MenuItem>
    </MenuList>
  );
};
