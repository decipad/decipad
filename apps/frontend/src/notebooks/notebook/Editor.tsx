import type { FC } from 'react';
import { useEffect, useMemo } from 'react';
import type { DocSyncEditor } from '@decipad/docsync';
import { useNotebookRoute } from '@decipad/routing';
import {
  EditorStylesContext,
  EditorStylesContextValue,
  ExternalDataSourcesContextProvider,
} from '@decipad/react-contexts';
import { EditorIcon, GlobalThemeStyles } from '@decipad/ui';
import { useNotebookStateAndActions } from './hooks';
import { useSetWorkspaceQuota } from './Editor.helpers';
import { notebookErrorFactory } from './Errors';
import { useNotebookWithIdState } from '@decipad/notebook-state';
import { EditorAttachmentsHandler } from '@decipad/editor-attachments';
import { TabEditorComponent } from '@decipad/editor';
import { isServerSideRendering } from '@decipad/support';
import { NotebookLogs } from './NotebookLogs';

const inLocalDev =
  'location' in globalThis && /localhost/.test(globalThis.location.hostname);

export interface EditorProps {
  readonly notebookId: string;
  readonly docsync: DocSyncEditor | undefined;
}

/**
 * Entire Editor Wrapper.
 *
 * Responsible for loading all backend data it needs.
 */
const AppEditor: FC = () => {
  const actions = useNotebookStateAndActions();

  useEffect(() => {
    if (actions.error) {
      throw notebookErrorFactory(actions.error.message);
    }
  }, [actions.error]);

  useSetWorkspaceQuota(actions.notebook?.workspace);

  const { isEmbed, notebookId } = useNotebookRoute();

  const controller = useNotebookWithIdState((s) => s.editor);

  //
  // Ugly hack.
  //
  // But Helmet doesn't work without side-effects.
  // I removed some re-renders from the top components and it stopped worked.
  //
  useEffect(() => {
    setTimeout(() => {
      if (actions.notebook?.name == null) {
        return;
      }

      document.title = `${actions.notebook.name} | Decipad`;
    }, 0);
  }, [actions.notebook?.name]);

  const editorStyles: EditorStylesContextValue = useMemo(
    () => ({
      color: actions.iconColor,
      numberFormatting: actions.numberFormatting ?? 'automatic',
    }),
    [actions.iconColor, actions.numberFormatting]
  );

  if (actions.workspaceId == null || controller == null) {
    return null;
  }

  return (
    <ExternalDataSourcesContextProvider provider={actions.externalData}>
      <EditorStylesContext.Provider value={editorStyles}>
        <div data-editorloaded data-hydrated={!isServerSideRendering()}>
          <GlobalThemeStyles color={actions.iconColor} />
          {!isEmbed && (
            <EditorIcon
              icon={actions.icon ?? 'Deci'}
              color={actions.iconColor}
              onChangeIcon={actions.updateIcon}
              onChangeColor={actions.updateIconColor}
              readOnly={actions.isReadOnly}
            />
          )}
          <EditorAttachmentsHandler
            getAttachmentForm={actions.getAttachmentForm}
            onAttached={actions.onAttached}
          />
          <TabEditorComponent
            workspaceId={actions.workspaceId}
            readOnly={actions.isReadOnly}
            controller={controller}
          />
        </div>
        {actions.isReadOnly && !inLocalDev && (
          <NotebookLogs notebookId={notebookId} />
        )}
      </EditorStylesContext.Provider>
    </ExternalDataSourcesContextProvider>
  );
};

export default AppEditor;
