import { ReactNode } from 'react';
import {
  useDraggingScroll,
  useScrollToHash,
  useSetCssVarWidth,
} from '../../hooks';
import { useNotebookMetaData } from '@decipad/react-contexts';
import * as S from './styles';

interface NotebookPageProps {
  readonly notebook: ReactNode;
  readonly topbar: ReactNode;
  readonly sidebar: ReactNode;
  readonly tabs: ReactNode;
  readonly isEmbed: boolean;
  readonly isReadOnly: boolean;
}

export const NotebookPage: React.FC<NotebookPageProps> = ({
  topbar,
  notebook,
  sidebar,
  tabs,
  isEmbed = false,
  isReadOnly,
}) => {
  const [sidebarComponent] = useNotebookMetaData((state) => [
    state.sidebarComponent,
  ]);

  const scrollToRef = useScrollToHash();
  const {
    ref: overflowingDiv,
    onDragEnd,
    onDragOver,
  } = useDraggingScroll<HTMLDivElement>();
  const articleRef = useSetCssVarWidth('editorWidth');

  const showSidebar =
    !isEmbed && sidebar && !isReadOnly && sidebarComponent !== 'closed';

  return (
    <S.AppWrapper isEmbed={isEmbed}>
      {topbar && <header>{topbar}</header>}

      <S.MainWrapper isEmbed={isEmbed} hasTabs={!!tabs} ref={scrollToRef}>
        <S.ArticleWrapper
          isEmbed={isEmbed}
          ref={articleRef}
          onDragEnd={onDragEnd}
          onDragOver={onDragOver}
        >
          <S.NotebookSpacingWrapper
            ref={overflowingDiv}
            id="overflowing-editor"
          >
            {notebook}
          </S.NotebookSpacingWrapper>
          {tabs}
        </S.ArticleWrapper>

        {showSidebar && (
          <S.AsideWrapper sidebarComponent={sidebarComponent}>
            {sidebar}
          </S.AsideWrapper>
        )}
      </S.MainWrapper>
    </S.AppWrapper>
  );
};
