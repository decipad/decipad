/* eslint decipad/css-prop-named-variable: 0 */
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { CaretDown } from 'libs/ui/src/icons';
import { FC } from 'react';
import {
  cssVar,
  p12Medium,
  p13Medium,
  p14Medium,
  red500,
} from '../../../primitives';
import { MenuItem, TextAndIconButton } from '../../../shared/atoms';
import { MenuList } from '../../../shared/molecules';
import { PermissionType } from '../../../types';
import { HumanReadablePermission } from '../CollabAccessDropdown/CollabAccessDropdown';

type CollabAccessDropdownProps = {
  isActivatedAccount?: boolean;
  isInvitationPicker?: boolean;

  currentPermission: PermissionType;
  disabled?: boolean;
  onRemove?: () => void;
  onChange: (newPermission: PermissionType) => void;
};

const dropDownItemStyles = css({
  marginTop: '6px',
  maxWidth: '200px',
});

const labelStyle = css(p13Medium, {
  borderRadius: '6px',
  border: `1px solid ${cssVar('borderSubdued')}`,
  backgroundColor: cssVar('backgroundSubdued'),
  padding: '4px 8px',
});

export const CollabMembershipDropdown: FC<CollabAccessDropdownProps> = ({
  isInvitationPicker,
  currentPermission,
  disabled,
  onRemove,
  onChange,
}) => {
  const permissionLabel = HumanReadablePermission[currentPermission];

  if (disabled) {
    return <span css={labelStyle}>{permissionLabel}</span>;
  }

  const trigger = (
    <div css={css(p12Medium)}>
      <TextAndIconButton
        text={permissionLabel}
        onClick={noop}
        color={isInvitationPicker ? 'transparent' : 'default'}
      >
        <CaretDown />
      </TextAndIconButton>
    </div>
  );

  return (
    <MenuList root dropdown align="end" sideOffset={4} trigger={trigger}>
      <MenuItem
        onSelect={() => onChange('ADMIN')}
        selected={currentPermission === 'ADMIN'}
      >
        <p css={p14Medium} data-testId="collab-member-admin">
          Administrator
        </p>
        <p css={dropDownItemStyles}>
          Can edit any notebook in this workspace and manage workspace members
        </p>
      </MenuItem>
      <MenuItem
        onSelect={() => onChange('WRITE')}
        selected={currentPermission === 'WRITE'}
      >
        <p css={p14Medium} data-testId="collab-member-editor">
          Editor
        </p>
        <p css={dropDownItemStyles}>Can edit any notebook in this workspace</p>
      </MenuItem>

      {onRemove && (
        <MenuItem onSelect={onRemove}>
          <p css={[p14Medium, { color: red500.rgb }]}>Remove</p>
        </MenuItem>
      )}
    </MenuList>
  );
};
