/* eslint decipad/css-prop-named-variable: 0 */
import { FC, ReactNode } from 'react';
import { useDraggingScroll, useScrollToHash } from '../../hooks';
import { SidebarComponent, useNotebookMetaData } from '@decipad/react-contexts';
import * as S from './styles';
import { PermissionType } from '../../types';
import { cssVar, tabletScreenQuery } from '../../primitives';

interface NotebookPageProps {
  readonly notebook: ReactNode;
  readonly topbar: ReactNode;
  readonly sidebar: ReactNode;
  readonly tabs: ReactNode;
  readonly isEmbed: boolean;

  // Undefined means we haven't loaded yet
  readonly isReadOnly: boolean | undefined;
  readonly permission?: PermissionType | null | undefined;
}

const ALLOWED_READER_SIDEBAR_COMPONENTS: SidebarComponent[] = ['annotations'];

/**
 * Documentation function
 *
 * Serves as a place to check logic for when to and not to show a sidebar
 */
function getShowSidebar(
  props: NotebookPageProps,
  sidebarComponent: SidebarComponent
) {
  if (props.permission == null) return false;

  if (props.isEmbed) return false;
  if (props.sidebar == null) return false;

  if (
    (props.isReadOnly == null || props.isReadOnly) &&
    !ALLOWED_READER_SIDEBAR_COMPONENTS.includes(sidebarComponent)
  )
    return false;

  if (sidebarComponent === 'closed') return false;

  return true;
}

export const NotebookPage: React.FC<NotebookPageProps> = (props) => {
  const { topbar, notebook, sidebar, tabs, isEmbed = false } = props;

  const sidebarComponent = useNotebookMetaData(
    (state) => state.sidebarComponent
  );

  const scrollToRef = useScrollToHash();
  const {
    ref: overflowingDiv,
    onDragEnd,
    onDragOver,
  } = useDraggingScroll<HTMLDivElement>();

  const showSidebar = getShowSidebar(props, sidebarComponent);

  return (
    <S.AppWrapper isEmbed={isEmbed}>
      {topbar && <header>{topbar}</header>}

      <S.MainWrapper isEmbed={isEmbed} hasTabs={!!tabs} ref={scrollToRef}>
        <S.ArticleWrapper
          isEmbed={isEmbed}
          onDragEnd={onDragEnd}
          onDragOver={onDragOver}
        >
          <div
            css={{
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <S.NotebookSpacingWrapper
              ref={overflowingDiv}
              id="overflowing-editor"
            >
              <div
                css={{
                  minHeight: '100%',
                  width: '100%',
                  display: 'flex',
                  gap: sidebarComponent === 'annotations' ? '16px' : '0px',
                  position: 'relative'
                }}
                id="this-one-lol"
              >
                <div
                  css={{
                    width: '100%',

                    backgroundColor: cssVar('backgroundMain'),
                    paddingTop: '64px',
                    paddingBottom: '200px',
                    borderRadius: '16px',
                  }}
                >
                  {notebook}
                </div>
                <div id="oh-portal-my-portal" css={{
                    flexGrow: 0,
                    minHeight: '100%',
                    position: 'relative',
                    [tabletScreenQuery]: {
                      position: 'absolute',
                      right: 0,
                      zIndex: 50,
                    }
                  }}></div>
              </div>
            </S.NotebookSpacingWrapper>
            {tabs}
          </div>
        </S.ArticleWrapper>
        <SidebarExtra
          showSidebar={showSidebar}
          sidebarComponent={sidebarComponent}
        >
          {sidebar}
        </SidebarExtra>
      </S.MainWrapper>
    </S.AppWrapper>
  );
};

const SidebarExtra: FC<{
  showSidebar: boolean;
  sidebarComponent: SidebarComponent;
  children: ReactNode;
}> = ({ showSidebar, sidebarComponent, children }) => {
  if (!showSidebar) {
    return null;
  }

  if (sidebarComponent === 'annotations') {
    return <>{children}</>;
  }

  return (
    <S.AsideWrapper sidebarComponent={sidebarComponent}>
      {children}
    </S.AsideWrapper>
  );
};
