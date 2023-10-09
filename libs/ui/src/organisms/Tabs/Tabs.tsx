/* eslint decipad/css-prop-named-variable: 0 */
import styled from '@emotion/styled';
import { FC, ReactNode, useCallback, useState } from 'react';
import { cssVar, p13Medium } from '../../primitives';
import { MenuList } from '../../molecules';
import { Brush, Caret, Edit, Hide, Plus, Trash } from '../../icons';
import { MenuItem } from '../../atoms';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { useToast } from '@decipad/toast';
import { deciTabsOverflowXStyles } from '../../styles/scrollbars';

export interface TabsProps {
  readonly tabs: Array<{ id: string; name: string }>;
  readonly activeTabId: string | undefined;
  readonly onClick: (id: string) => void;
  readonly onCreateTab: () => string;
  readonly onRenameTab: (tabId: string, name: string) => void;
  readonly onDeleteTab: (tabId: string) => void;
}

export const Tabs: FC<TabsProps> = ({
  tabs,
  activeTabId,
  onClick,
  onCreateTab,
  onRenameTab,
  onDeleteTab,
}) => {
  const [editableTabId, setEditableTabId] = useState<string | undefined>(
    undefined
  );

  const toast = useToast();

  const onSubmitEdit = useCallback(
    (id: string) => (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const { value } = event.currentTarget.tabName as HTMLInputElement;
      if (value == null) {
        return;
      }

      if (value === '') {
        toast.warning('Tab name cannot be empty');
        setEditableTabId(undefined);
        return;
      }

      onRenameTab(id, value);
      setEditableTabId(undefined);
    },
    [onRenameTab, toast]
  );

  return (
    <TabsWrapper>
      <TabsContainer>
        {tabs.map(({ id, name }) => {
          if (id === editableTabId) {
            return (
              <BaseTabWrapper value={id} isActive={true}>
                <BaseTabForm onSubmit={onSubmitEdit(id)}>
                  <BaseTabInput
                    onBlur={() => setEditableTabId(undefined)}
                    type="text"
                    name="tabName"
                    defaultValue={name}
                    placeholder="Tab Name..."
                    autoFocus
                    pattern=".*[^ ].*"
                  />
                  <input type="submit" hidden />
                </BaseTabForm>
              </BaseTabWrapper>
            );
          }

          return (
            <BaseTab
              key={id}
              id={id}
              isActive={id === activeTabId}
              onClick={() => onClick(id)}
              onRename={() => setEditableTabId(id)}
              onDelete={() => onDeleteTab(id)}
            >
              {name}
            </BaseTab>
          );
        })}
        <NewTabButton
          onClick={() => {
            const id = onCreateTab();
            setEditableTabId(id);
          }}
        >
          <Plus />
          Add tab
        </NewTabButton>
      </TabsContainer>
    </TabsWrapper>
  );
};

interface BaseTabProps {
  isActive: boolean;
  children: ReactNode;
  id: string;
  onClick: () => void;
  onRename: () => void;
  onDelete: () => void;
}

const BaseTab: FC<BaseTabProps> = ({
  isActive,
  children,
  id,
  onClick,
  onRename,
  onDelete,
}) => {
  const [open, setOpen] = useState(false);

  return (
    <BaseTabWrapper value={id} isActive={isActive}>
      <BaseTabContent onClick={onClick}>{children}</BaseTabContent>
      {isActive && (
        <MenuList
          root
          dropdown
          trigger={
            <IconWrapper>
              <Caret variant="down" />
            </IconWrapper>
          }
          open={open}
          onChangeOpen={setOpen}
        >
          <MenuItem icon={<Edit />} onSelect={onRename}>
            Rename Tab
          </MenuItem>
          <MenuItem icon={<Brush />}>Change Icon</MenuItem>
          <MenuItem icon={<Hide />}>Hide From Reader</MenuItem>
          <MenuItem icon={<Trash />} onSelect={onDelete}>
            Delete Tab
          </MenuItem>
        </MenuList>
      )}
    </BaseTabWrapper>
  );
};

const TabsWrapper = styled(TabsPrimitive.Root)(
  {
    position: 'relative',
    zIndex: 10,
    display: 'flex',
    flex: '0 0 52px',
    margin: '0px -1px',
    overflow: 'hidden',
    backgroundColor: cssVar('backgroundDefault'),
  },
  deciTabsOverflowXStyles
);

const TabsContainer = styled(TabsPrimitive.List)({
  display: 'flex',
  alignItems: 'center',
  flex: 1,
  height: '40px',
  backgroundColor: cssVar('backgroundHeavy'),
  borderBottomLeftRadius: '16px',
  borderBottomRightRadius: '16px',
});

const IconWrapper = styled.div({
  position: 'absolute',
  top: '10px',
  right: '12px',
  width: '16px',
  height: '16px',
});

const BaseTabWrapper = styled(TabsPrimitive.Trigger)<{ isActive: boolean }>(
  (props) => ({
    position: 'relative',
    minWidth: '80px',
    height: '40px',
    display: 'flex',
    gap: '4px',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '0px 8px',
    cursor: 'pointer',

    ...(props.isActive && {
      backgroundColor: cssVar('backgroundMain'),
      borderRadius: '0px 0px 12px 12px',
      boxShadow: `inset 0px -1px 0px 1px ${cssVar('backgroundHeavy')}`,

      '&:first-of-type': {
        borderRadius: '0px 0px 12px 16px',

        '&::before': {
          display: 'none',
        },
      },

      // sometimes my genius is... it's almost frightening
      '&::before, &::after': {
        content: '""',
        position: 'absolute',
        top: 0,
        width: '12px',
        height: '12px',
        backgroundColor: cssVar('backgroundHeavy'),
      },

      '&::before': {
        left: -11, // account 1px for inset shadow
        borderRadius: '0px 12px 0px 0px',
        boxShadow: `4px -4px 0 4px ${cssVar('backgroundMain')}`,
      },

      '&::after': {
        right: -11, // account 1px for inset shadow
        borderRadius: '12px 0px 0px 0px',
        boxShadow: `-4px -4px 0 4px ${cssVar('backgroundMain')}`,
      },
    }),

    svg: {
      width: '16px',
      height: '16px',
    },
  })
);

const BaseTabContent = styled.div({
  ...p13Medium,
  display: 'block',
  alignItems: 'center',
  margin: '0px 24px 0px 16px',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  minWidth: '40px',
});

const BaseTabForm = styled.form({
  width: '160px',
});

const BaseTabInput = styled.input({
  ...p13Medium,
  width: '100%',
  padding: '3px 6px 2px',
  border: `1px solid ${cssVar('backgroundHeavy')}`,
  borderRadius: '8px',

  '&::placeholder': {
    color: cssVar('textSubdued'),
  },
});

const NewTabButton = styled.button({
  ...p13Medium,
  position: 'sticky',
  right: '6px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  height: '40px',
  padding: '0px 16px',
  marginLeft: '6px',
  borderRadius: '12px',
  backgroundColor: cssVar('backgroundHeavy'),
  border: 'none',
  color: cssVar('textSubdued'),
  whiteSpace: 'nowrap',
  cursor: 'pointer',
  boxShadow: `inset 0px 0px 0px 1px ${cssVar('backgroundHeavy')}`,

  svg: {
    width: '18px',
    height: '18px',
    marginBottom: '2px',

    path: {
      stroke: cssVar('textSubdued'),
    },
  },

  '&:hover': {
    backgroundColor: cssVar('backgroundDefault'),
    color: cssVar('textHeavy'),

    svg: {
      path: {
        stroke: cssVar('textHeavy'),
      },
    },
  },
});
