/* eslint decipad/css-prop-named-variable: 0 */
import styled from '@emotion/styled';
import { FC, ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { cssVar, p13Bold, p13Medium } from '../../primitives';
import { IconPopover, MenuList } from '../../molecules';
import { Caret, Edit, Hide, Plus, Show, Trash } from '../../icons';
import * as icons from '../../icons';
import { MenuItem } from '../../atoms';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { useToast } from '@decipad/toast';
import { deciTabsOverflowXStyles } from '../../styles/scrollbars';
import { UserIconKey } from '@decipad/editor-types';

export interface TabsProps {
  readonly tabs: Array<{
    id: string;
    name: string;
    icon: UserIconKey;
    isHidden: boolean;
  }>;
  readonly isReadOnly: boolean;
  readonly activeTabId: string | undefined;
  readonly onClick: (id: string) => void;
  readonly onCreateTab: () => string;
  readonly onRenameTab: (tabId: string, name: string) => void;
  readonly onDeleteTab: (tabId: string) => void;
  readonly onChangeIcon: (tabId: string, icon: UserIconKey) => void;
  readonly onToggleShowHide: (tabId: string) => void;
}

export const NotebookTabs: FC<TabsProps> = ({
  tabs,
  activeTabId,
  isReadOnly,
  onClick,
  onCreateTab,
  onRenameTab,
  onDeleteTab,
  onChangeIcon: _onChangeIcon,
  onToggleShowHide,
}) => {
  const [editableTabId, setEditableTabId] = useState<string | undefined>(
    undefined
  );

  const toast = useToast();

  // Used to set the width of the input to the length of the tab name
  const resizeSpanRef = useRef<HTMLSpanElement>(null);
  const [inputWidth, setInputWidth] = useState('auto');
  const [inputContent, setInputContent] = useState<string | undefined>(
    undefined
  );

  useEffect(() => {
    if (resizeSpanRef.current && inputContent) {
      setInputWidth(`${resizeSpanRef.current.offsetWidth}px`);
    }
  }, [inputContent]);

  const onChangeInputResize = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      if (!event.target) {
        return;
      }
      const { value } = event.target;
      setInputContent(value);
    },
    []
  );
  // End of part related to input width

  const onDelete = useCallback(
    (id: string, isLast: boolean) => () => {
      if (isLast) {
        toast.warning('You cannot delete the last tab');
        return;
      }

      onDeleteTab(id);
    },
    [onDeleteTab, toast]
  );

  const onChangeIcon = useCallback(
    (id: string) => (icon: UserIconKey) => {
      _onChangeIcon(id, icon);
    },
    [_onChangeIcon]
  );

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
        {tabs.map(({ id, name, icon, isHidden }) => {
          const Icon = icons[icon];
          if (id === editableTabId) {
            return (
              <BaseTabWrapper
                hidden={isReadOnly && isHidden}
                isHidden={isHidden}
                value={id}
                key={id}
                isActive={true}
              >
                <BaseTabForm onSubmit={onSubmitEdit(id)}>
                  <HiddenResizeSpan ref={resizeSpanRef}>
                    {inputContent}
                  </HiddenResizeSpan>
                  <BaseTabInput
                    onChange={onChangeInputResize}
                    onFocus={onChangeInputResize}
                    style={{
                      width: inputWidth,
                    }}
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
              isReadOnly={isReadOnly}
              isHidden={isHidden}
              isActive={id === activeTabId}
              onClick={() => onClick(id)}
              onRename={() => setEditableTabId(id)}
              onDelete={onDelete(id, tabs.length === 1)}
              onToggleShowHide={() => onToggleShowHide(id)}
            >
              {isReadOnly ? (
                <BaseTabIcon>
                  <Icon />
                </BaseTabIcon>
              ) : isHidden ? (
                <BaseTabIcon>
                  <Hide />
                </BaseTabIcon>
              ) : (
                <IconPopover
                  iconOnly
                  color="Catskill"
                  trigger={
                    <BaseTabIcon>
                      <Icon />
                    </BaseTabIcon>
                  }
                  onChangeIcon={onChangeIcon(id)}
                  onChangeColor={() => {}}
                />
              )}
              <BaseTabName>{name}</BaseTabName>
            </BaseTab>
          );
        })}
        <NewTabButton
          hidden={isReadOnly}
          disabled={isReadOnly}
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
  isReadOnly: boolean;
  children: ReactNode;
  id: string;
  isHidden: boolean;
  onClick: () => void;
  onRename: () => void;
  onDelete: () => void;
  onToggleShowHide: () => void;
}

const BaseTab: FC<BaseTabProps> = ({
  isActive,
  isReadOnly,
  children,
  id,
  isHidden,
  onClick,
  onRename,
  onDelete,
  onToggleShowHide,
}) => {
  const [open, setOpen] = useState(false);

  const handleClickRename = useCallback(
    (event: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
      event.preventDefault();
      event.stopPropagation();

      switch (event.detail) {
        case 1:
          onClick();
          break;
        // Double click
        case 2:
          onRename();
          break;
      }
    },
    [onClick, onRename]
  );

  return (
    <BaseTabWrapper
      hidden={isReadOnly && isHidden}
      value={id}
      isActive={isActive}
      isHidden={isHidden}
    >
      <BaseTabContent onClick={isReadOnly ? onClick : handleClickRename}>
        {children}
      </BaseTabContent>
      {isActive && !isReadOnly && (
        <MenuList
          root
          dropdown
          trigger={
            <IconWrapper>
              <Caret variant={open ? 'up' : 'down'} />
            </IconWrapper>
          }
          open={open}
          onChangeOpen={setOpen}
        >
          <MenuItem icon={<Edit />} onSelect={onRename}>
            Rename Tab
          </MenuItem>
          <MenuItem
            icon={isHidden ? <Show /> : <Hide />}
            onSelect={onToggleShowHide}
          >
            {isHidden ? 'Show To Reader' : 'Hide From Reader'}
          </MenuItem>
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
    backgroundColor: cssVar('backgroundAccent'),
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
  right: '10px',
  width: '20px',
  height: '20px',
  borderRadius: '4px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',

  '&:hover': {
    backgroundColor: cssVar('backgroundDefault'),
    svg: {
      path: {
        fill: cssVar('textHeavy'),
      },
    },
  },

  svg: {
    width: '16px',
    height: '16px',

    path: {
      fill: cssVar('textSubdued'),
    },
  },
});

const BaseTabWrapper = styled(TabsPrimitive.Trigger)<{
  isActive: boolean;
  isHidden: boolean;
}>((props) => ({
  position: 'relative',
  minWidth: '80px',
  height: '40px',
  display: 'flex',
  gap: '4px',
  justifyContent: 'center',
  alignItems: 'center',
  padding: '0px 8px',
  cursor: 'pointer',

  ...(props.isHidden &&
    !props.isActive && {
      opacity: 0.5,
    }),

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
}));

const BaseTabIcon = styled.div({
  width: '20px',
  height: '20px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',

  svg: {
    width: '18px',
    height: '18px',
  },
});

const BaseTabName = styled.span({
  ...p13Medium,
  display: 'block',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  minWidth: '40px',
});

const BaseTabContent = styled.div({
  display: 'flex',
  alignItems: 'flex-end',
  margin: '0px 28px 0px 4px',
  minWidth: '64px',
  gap: '4px',
});

const BaseTabForm = styled.form({
  minWidth: '16px',
  margin: '0px 44px 0px 8px',
});

const HiddenResizeSpan = styled.span({
  ...p13Medium,
  position: 'absolute',
  opacity: 0,
  pointerEvents: 'none',
  padding: '0px 2px',
});

const BaseTabInput = styled.input({
  ...p13Bold,
  minWidth: '100%',
  padding: '4px 0px 2px',
  backgroundColor: cssVar('backgroundMain'),
  border: 'none',

  '&::placeholder': {
    color: cssVar('textSubdued'),
  },
});

const NewTabButton = styled.button({
  ...p13Medium,
  position: 'sticky',
  right: '2px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  height: '32px',
  padding: '2px 12px 0px 8px',
  marginLeft: '6px',
  borderRadius: '8px',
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
