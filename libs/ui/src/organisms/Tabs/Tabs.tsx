import styled from '@emotion/styled';
import { FC, ReactNode, useCallback, useState } from 'react';
import { cssVar } from '../../primitives';
import { MenuList } from '../../molecules';
import { Brush, Caret, Edit, Hide, Plus, Trash } from '../../icons';
import { MenuItem } from '../../atoms';
import * as TabsPrimitive from '@radix-ui/react-tabs';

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

  const onSubmitEdit = useCallback(
    (id: string) => (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const { value } = event.currentTarget.tabName as HTMLInputElement;
      if (value == null) return;

      onRenameTab(id, value);
      setEditableTabId(undefined);
    },
    [onRenameTab]
  );

  return (
    <TabsWrapper>
      {tabs.map(({ id, name }) => {
        if (id === editableTabId) {
          return (
            <EditableTab key={id}>
              <form onSubmit={onSubmitEdit(id)}>
                <input
                  onBlur={() => setEditableTabId(undefined)}
                  type="text"
                  name="tabName"
                  placeholder="Name..."
                  autoFocus
                  pattern=".*[^ ].*"
                  required
                />
                <input type="submit" hidden />
              </form>
            </EditableTab>
          );
        }

        return (
          <SingleTabUI
            key={id}
            isActive={id === activeTabId}
            onClick={() => onClick(id)}
            onRename={() => setEditableTabId(id)}
            onDelete={() => onDeleteTab(id)}
          >
            {name}
          </SingleTabUI>
        );
      })}
      <button
        onClick={() => {
          const id = onCreateTab();
          setEditableTabId(id);
        }}
      >
        <Plus />
        Add tab
      </button>
    </TabsWrapper>
  );
};

interface SingleTabProps {
  isActive: boolean;
  children: ReactNode;
  onClick: () => void;
  onRename: () => void;
  onDelete: () => void;
}

const SingleTabUI: FC<SingleTabProps> = ({
  isActive,
  children,
  onClick,
  onRename,
  onDelete,
}) => {
  const [open, setOpen] = useState(false);

  return (
    <TabWrapper isActive={isActive}>
      <div onClick={onClick}>{children}</div>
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
    </TabWrapper>
  );
};

const TabsWrapper = styled(TabsPrimitive.Root)({
  zIndex: 10,
  width: '100%',
  display: 'flex',
  height: '40px',
  backgroundColor: cssVar('backgroundDefault'),
  borderBottomLeftRadius: '16px',
  borderBottomRightRadius: '16px',
});

const IconWrapper = styled.div({
  width: '16px',
  height: '16px',
});

const TabWrapper = styled.div<{ isActive: boolean }>((props) => ({
  width: '110px',
  display: 'flex',
  gap: '4px',
  justifyContent: 'center',
  alignItems: 'center',
  borderRadius: '16px',
  ...(props.isActive && {
    backgroundColor: cssVar('backgroundMain'),
    borderRadius: '0px 0px 16px 16px',
  }),

  svg: {
    width: '16px',
    height: '16px',
  },
}));

const EditableTab = styled.div({
  width: '110px',
  height: '100%',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  borderRadius: '16px',
  input: {
    width: '100%',
    border: 0,
    borderRadius: '4px',
    padding: '4px',
    backgroundColor: 'inherit',
  },
});
