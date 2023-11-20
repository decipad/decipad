import { ComponentProps, FC, useEffect } from 'react';
import { Editor } from './Editor.component';
import { useRouteParams } from 'typesafe-routes/react-router';
import { notebooks } from '@decipad/routing';
import { EditorIdContext, useNotebookMetaData } from '@decipad/react-contexts';
import { TitleEditor } from './TitleEditor.component';
import { useUndo } from './hooks/useUndo';
import { useNavigate } from 'react-router-dom';
import { MinimalRootEditorWithEventsAndTabsAndUndoAndTitleEditor } from '@decipad/editor-types';
import { useTabs } from '@decipad/editor-hooks';
import { useRecoverNotebook } from './hooks';
import {
  Button,
  EditorPlaceholder,
  cssVar,
  cssVarHex,
  p13Medium,
  p14Bold,
  transparencyHex,
} from '@decipad/ui';
import styled from '@emotion/styled';
import { captureException } from '@sentry/browser';
import { useIntercom } from 'react-use-intercom';

type TabEditorComponentProps = Omit<
  ComponentProps<typeof Editor>,
  'editor' | 'tabIndex' | 'titleEditor'
> & {
  controller: MinimalRootEditorWithEventsAndTabsAndUndoAndTitleEditor;
};

/**
 * We should initialize all tab editors first of all.
 * and then render them instead of doing this here.
 */

export const TabEditorComponent: FC<TabEditorComponentProps> = ({
  controller,
  readOnly,
  notebookId,
  workspaceId,
  loaded,
}) => {
  const { notebook, tab, embed } = useRouteParams(notebooks({}).notebook);
  const tabs = useTabs();
  const nav = useNavigate();

  useUndo(controller);
  const showRecovery = useRecoverNotebook();

  // our fallback tab is the first non hidden tab
  const defaultTabId = tabs.find((t) => !t.isHidden)?.id ?? tabs.at(0)?.id;

  // check if the tab was provided and exists
  const tabExists = !!tabs.find((t) => t.id === tab);

  // check if the tab was provided and is hidden
  const tabIsHidden = tabs.find((t) => t.id === tab)?.isHidden;

  useEffect(() => {
    if (showRecovery && tabs.length === 0) {
      // The users notebook state is complely empty (no title, not tab, literally nothing).
      captureException('Users notebook is completely empty');
    }
  }, [showRecovery, tabs.length]);

  // if we are in read mode and tab doesn't exist or is hidden, then we navigate to the first non hidden tab
  if (readOnly && (!tabExists || tabIsHidden)) {
    if (defaultTabId) {
      nav(notebooks({}).notebook({ notebook, tab: defaultTabId, embed }).$);
    }
    if (showRecovery) {
      throw new Error('Readonly user in a broken notebook');
    }
    return <EditorPlaceholder />;
  }

  // leaving this until tabs reach production
  // selects 0 index tab if tab is not provided
  const tabEditorIndex = controller.getTabEditorIndex(
    tabExists ? tab : defaultTabId
  );

  if (tabEditorIndex === -1) {
    if (showRecovery) {
      return <InfiniteLoadingWarning />;
    }

    if (tab != null) {
      // We hit an edge case, where we have a link to a tab that was deleted.
      nav(notebooks({ notebook }).notebook({ notebook, embed }).$);
    }
    return <EditorPlaceholder />;
  }

  const subEditor = controller.getTabEditorAt(tabEditorIndex);
  const titleEditor = controller.getTitleEditor();

  return (
    <EditorIdContext.Provider value={notebookId}>
      <Editor
        key={tab}
        notebookId={notebookId}
        workspaceId={workspaceId}
        readOnly={readOnly}
        loaded={loaded}
        editor={subEditor}
        tabIndex={tabEditorIndex}
        titleEditor={
          <TitleEditor
            tab={tab}
            editor={titleEditor}
            initialValue={titleEditor.children}
            readOnly={readOnly}
            onUndo={controller.undo}
            onRedo={controller.redo}
          />
        }
      />
    </EditorIdContext.Provider>
  );
};

const InfiniteLoadingWarning: FC = () => {
  const { show, showNewMessage } = useIntercom();
  const [setCanEdit] = useNotebookMetaData((s) => [s.setCanEdit]);

  useEffect(() => {
    setCanEdit(false);
  }, [setCanEdit]);

  return (
    <>
      <EditorAndTabsOverlay />
      <LoadingDiv>
        <div>
          <p css={p14Bold}>Sorry, we think your notebook might be broken.</p>
          <p css={p13Medium}>
            Don't worry, we'll do our best to help you recover. Please contact
            us on any of the following:
          </p>
          <section>
            <Button
              type="primary"
              onClick={() => {
                show();
                showNewMessage();
              }}
            >
              Contact Live Support
            </Button>
            <Button type="primary" href="http://discord.gg/decipad">
              Join our Discord
            </Button>
          </section>
          <p css={[p13Medium, { marginTop: '4px' }]}>
            Or email us at:{' '}
            <a href="mailto:support@decipad.com">support@decipad.com</a>
          </p>
        </div>
      </LoadingDiv>
    </>
  );
};

const LoadingDiv = styled.div({
  width: '100%',
  // so we can be above the editor.
  position: 'absolute',
  left: 0,
  display: 'flex',
  justifyContent: 'center',
  zIndex: 200,
  div: {
    backgroundColor: cssVar('backgroundHeavy'),
    marginTop: '24px',
    padding: '8px 12px',
    width: '100%',
    maxWidth: `580px`,
    borderRadius: '12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    section: {
      display: 'flex',
      gap: '8px',
      justifyItems: 'space-between',
      alignItems: 'center',
    },
  },
});

const EditorAndTabsOverlay = styled.div({
  width: '100%',
  height: '100%',
  backgroundColor: transparencyHex(cssVarHex('backgroundAccent'), 0.5),
  position: 'absolute',
  zIndex: 100,
  top: 0,
  left: 0,
});
