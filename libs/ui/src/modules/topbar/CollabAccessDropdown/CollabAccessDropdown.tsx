/* eslint decipad/css-prop-named-variable: 0 */
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { FC, useCallback } from 'react';
import { MenuList } from '../../../shared/molecules';
import { Button, MenuItem, TextAndIconButton } from '../../../shared';
import {
  cssVar,
  p12Medium,
  p12Bold,
  p12Regular,
  p13Medium,
  p14Medium,
  red500,
} from '../../../primitives';
import { PermissionType } from '../../../types';
import { CaretDown } from 'libs/ui/src/icons';
import { useCurrentWorkspaceStore } from '@decipad/react-contexts';

type CollabAccessDropdownProps = {
  isActivatedAccount?: boolean;
  isInvitationPicker?: boolean;

  currentPermission: PermissionType;
  disable?: boolean;
  onRemove?: () => void;
  onChange?: (newPermission: PermissionType) => void;
  canInviteEditors?: boolean;
  canInviteReaders?: boolean;
};

const HumanReadablePermission: Record<PermissionType, string> = {
  READ: 'reader',
  WRITE: 'editor',
  ADMIN: 'author',
};

export const CollabAccessDropdown: FC<CollabAccessDropdownProps> = ({
  isInvitationPicker,
  currentPermission,
  onRemove,
  onChange,
  disable,
  canInviteReaders,
  canInviteEditors,
}) => {
  const permissionLabel = HumanReadablePermission[currentPermission];

  const onReaderSelected = useCallback(() => {
    onChange?.('READ');
  }, [onChange]);

  const onCollaboratorSelected = useCallback(() => {
    onChange?.('WRITE');
  }, [onChange]);

  const { setIsUpgradeWorkspaceModalOpen } = useCurrentWorkspaceStore();

  if (disable) {
    return <div css={css(p12Medium)}>{permissionLabel}</div>;
  }

  const triggerElement = (caret = true) => (
    <div
      css={css(p12Medium, !caret && { button: { cursor: 'default' } })}
      data-testId="collaboration-level-dropdown"
    >
      <TextAndIconButton
        text={permissionLabel}
        onClick={noop}
        color={isInvitationPicker ? 'transparent' : 'default'}
      >
        {caret && <CaretDown />}
      </TextAndIconButton>
    </div>
  );

  return currentPermission === 'ADMIN' ? (
    triggerElement(false)
  ) : (
    <MenuList
      portal
      root
      dropdown
      align="end"
      sideOffset={4}
      trigger={triggerElement(true)}
    >
      <MenuItem
        onSelect={onCollaboratorSelected}
        selected={currentPermission === 'WRITE'}
        testid="notebook-editor"
        disabled={!canInviteEditors}
      >
        <p css={p13Medium}>Notebook editor</p>
        <div css={warningWrapperStyles}>
          <p css={dropDownItemStyles}>Can edit only this notebook</p>
          {!canInviteEditors && (
            <Button
              type="primaryBrand"
              size="extraExtraSlim"
              styles={buttonExtraStyles}
              onClick={() => {
                setIsUpgradeWorkspaceModalOpen(true);
              }}
              sameTab={true} // change this to false if you want to work on payments locally
              testId="integration_upgrade_pro"
            >
              Upgrade
            </Button>
          )}
        </div>
      </MenuItem>
      <MenuItem
        onSelect={onReaderSelected}
        selected={currentPermission === 'READ'}
        disabled={!canInviteReaders}
        testid="notebook-reader"
      >
        <p css={p13Medium}>Notebook reader</p>
        <div css={warningWrapperStyles}>
          <p css={dropDownItemStyles}>
            Can read and interact only with this notebook
          </p>
          {!canInviteReaders && (
            <Button
              type="primaryBrand"
              size="extraExtraSlim"
              styles={buttonExtraStyles}
              onClick={() => {
                setIsUpgradeWorkspaceModalOpen(true);
              }}
              sameTab={true} // change this to false if you want to work on payments locally
              testId="integration_upgrade_pro"
            >
              Upgrade
            </Button>
          )}
        </div>
      </MenuItem>

      {onRemove && (
        <MenuItem onSelect={onRemove}>
          <p css={dangerOptionStyles}>Remove</p>
        </MenuItem>
      )}
    </MenuList>
  );
};

const buttonExtraStyles = css(p12Bold, {
  marginLeft: '10px',
  flexGrow: 0,
  alignSelf: 'baseline',
});

const dropDownItemStyles = css(p12Regular, {
  color: cssVar('textSubdued'),
  marginTop: '6px',
  maxWidth: '224px',
});

const dangerOptionStyles = css(p14Medium, {
  color: red500.rgb,
});

const warningWrapperStyles = css({
  display: 'flex',
  justifyContent: 'space-between',
  '& > div': {
    width: '16px',
  },
});
