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
}

export const NotebookPage: React.FC<NotebookPageProps> = ({
  topbar,
  notebook,
  sidebar,
  tabs,
  isEmbed = false,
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

  return (
    <S.AppWrapper isEmbed={isEmbed}>
      {topbar && <header>{topbar}</header>}

      <S.MainWrapper isEmbed={isEmbed} hasTabs={!!tabs} ref={scrollToRef}>
        <S.ArticleWrapper
          isEmbed={isEmbed}
          isAssistantOpen={sidebarComponent === 'ai'}
          isSidebarOpen={sidebarComponent !== 'closed' && !isEmbed}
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

        {!isEmbed && sidebar && (
          <S.AsideWrapper
            isSidebarOpen={sidebarComponent === 'default-sidebar'}
            isAssistantOpen={sidebarComponent === 'ai'}
          >
            {sidebar}
          </S.AsideWrapper>
        )}
      </S.MainWrapper>
    </S.AppWrapper>
  );
};
