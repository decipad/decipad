/* eslint-disable decipad/css-prop-named-variable */
import { FC, useState } from 'react';
import { notebooks as notebooksRouting } from '@decipad/routing';
import { useCreateNotebookMutation } from '@decipad/graphql-client';
import { Folder, Sheet, Add } from '../../icons';
import { hexToOpaqueColor } from '../../primitives';
import { Divider } from '../../shared';
import { Anchor, colorSwatches, DNDItemTypes } from '../../utils';
import { NavigationList } from '../workspace/NavigationList/NavigationList';
import { SectionItem } from '../workspace/SectionItem/SectionItem';
import * as Styled from './styles';
import type { NavigationSidebarProps } from './types';

export const minWidthForItemStyles = { minWidth: '132px' };

export const NavigationSidebar: FC<NavigationSidebarProps> = ({
  sections,
  numberCatalog,
  notebooks,
  workspaceId,
}) => {
  const [selectedSection, setSelectedSection] = useState<string | undefined>(
    undefined
  );

  const createNotebook = useCreateNotebookMutation()[1];
  const handleCreateNotebook = async () => {
    const args = {
      workspaceId: workspaceId ?? '',
      sectionId: selectedSection,
      name: 'Welcome to Decipad!',
    };

    await createNotebook(args);
  };

  return (
    <Styled.NavigationSidebarWrapperStyles data-testid="editor-navigation-bar">
      <Styled.NavigationTitleWrapper>
        <Styled.NavigationTitle>Navigation</Styled.NavigationTitle>
        <Styled.IconWrapper role="button" onClick={handleCreateNotebook}>
          <Add />
        </Styled.IconWrapper>
      </Styled.NavigationTitleWrapper>
      <NavigationList>
        {[
          sections.map((section) => {
            const notebooksPerSection =
              notebooks?.filter(
                (notebook) => notebook.sectionId === section.id
              ) || [];
            return (
              <SectionItem
                ident={0}
                dndInfo={{
                  target: DNDItemTypes.ICON,
                  id: section.id,
                }}
                highlightOnOver={false}
                isActive={false} // this might be only useful for collapse/expand
                color={
                  hexToOpaqueColor(section.color) || colorSwatches.Catskill.base
                }
                key={`section-item-${section.id}`}
                MenuComponent={undefined}
              >
                <Styled.ItemWrapper
                  onClick={() => {
                    setSelectedSection(section.id);
                  }}
                >
                  <Styled.IconWrapper color={section.color}>
                    <Folder />
                  </Styled.IconWrapper>
                  <Styled.TextWrapper>{section.name}</Styled.TextWrapper>
                </Styled.ItemWrapper>
                {[
                  notebooksPerSection.map((notebook) => {
                    const { id, name } = notebook;
                    const href = notebooksRouting({}).notebook({
                      notebook: { id, name },
                    }).$;
                    return (
                      <Anchor href={href} key={`notebook-item-${notebook.id}`}>
                        <Styled.ItemWrapper
                          marginLeft={22}
                          highlightOnOver={true}
                        >
                          <Styled.IconWrapper>
                            <Sheet />
                          </Styled.IconWrapper>
                          <Styled.TextWrapper>
                            {notebook.name}
                          </Styled.TextWrapper>
                        </Styled.ItemWrapper>
                      </Anchor>
                    );
                  }),
                ]}
              </SectionItem>
            );
          }),
        ]}
      </NavigationList>
      <div css={{ padding: '10px 0' }}>
        <Divider />
      </div>
      <Styled.NavigationTitle>Notebook Data</Styled.NavigationTitle>
      {numberCatalog}
    </Styled.NavigationSidebarWrapperStyles>
  );
};
