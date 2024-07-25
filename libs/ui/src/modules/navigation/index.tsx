import { FC } from 'react';
import { Add, Ellipsis, Folder } from '../../icons';
import { hexToOpaqueColor } from '../../primitives';
import { MenuItem, MenuList } from '../../shared';
import { colorSwatches, DNDItemTypes } from '../../utils';
import { NavigationItem } from '../workspace/NavigationItem/NavigationItem';
import { NavigationList } from '../workspace/NavigationList/NavigationList';
import { SectionItem } from '../workspace/SectionItem/SectionItem';
import * as Styled from './styles';
import type { NavigationSidebarProps } from './types';

export const minWidthForItemStyles = { minWidth: '132px' };

export const NavigationSidebar: FC<NavigationSidebarProps> = () => {
  return (
    <Styled.NavigationSidebarWrapperStyles data-testid="editor-navigation-bar">
      <NavigationList>
        {[
          [
            { id: '123', color: '#ff4412', name: 'Work' },
            { id: '123', color: '#034ff2', name: 'Personal' },
            { id: '123', color: '#afff1a', name: 'Jokes' },
          ].map((section) => {
            const selected = true;
            return (
              <SectionItem
                ident={0}
                href=""
                dndInfo={{
                  target: DNDItemTypes.ICON,
                  id: section.id,
                }}
                isActive={selected}
                color={
                  hexToOpaqueColor(section.color) || colorSwatches.Catskill.base
                }
                key={`section-item-${section.id}`}
                MenuComponent={
                  selected ? (
                    <MenuList
                      root
                      dropdown
                      modal={false}
                      align="start"
                      side="bottom"
                      trigger={
                        <Styled.IconWrapper as="button" color={section.color}>
                          <Ellipsis />
                        </Styled.IconWrapper>
                      }
                    >
                      <MenuItem
                        key={`menu-folder-rename-${section.id}`}
                        onSelect={() => {}}
                      >
                        <div css={minWidthForItemStyles}>Edit</div>
                      </MenuItem>
                      <MenuItem
                        key={`menu-folder-delete-${section.id}`}
                        onSelect={() => {}}
                      >
                        <div css={minWidthForItemStyles}>Delete</div>
                      </MenuItem>
                    </MenuList>
                  ) : undefined
                }
              >
                <Styled.ItemWrapper>
                  <Styled.IconWrapper color={section.color}>
                    <Folder />
                  </Styled.IconWrapper>
                  <Styled.TextWrapper>{section.name}</Styled.TextWrapper>
                </Styled.ItemWrapper>
              </SectionItem>
            );
          }),
          <NavigationItem onClick={() => {}} isActive={false} key="new-folder">
            <Styled.ItemWrapper data-testid="new-section-button" isButton>
              <Styled.IconWrapper>
                <Add />
              </Styled.IconWrapper>
              <Styled.TextWrapper>New folder</Styled.TextWrapper>
            </Styled.ItemWrapper>
          </NavigationItem>,
        ]}
      </NavigationList>
    </Styled.NavigationSidebarWrapperStyles>
  );
};
