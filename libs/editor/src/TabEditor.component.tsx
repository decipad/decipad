import {
  ComponentProps,
  FC,
  useMemo,
  useEffect,
  useState,
  useRef,
} from 'react';
import { Editor } from './Editor.component';
import { useRouteParams } from 'typesafe-routes/react-router';
import { notebooks } from '@decipad/routing';
import { EditorIdContext, useNotebookMetaData } from '@decipad/react-contexts';
import { TitleEditor } from './TitleEditor.component';
import { useUndo } from './hooks/useUndo';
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
import { useIntercom } from 'react-use-intercom';
import { captureException } from '@decipad/computer';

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
  const { tab: tabId } = useRouteParams(notebooks({}).notebook);
  const tabs = useTabs(readOnly);
  const [scenarios, setScenarios] = useState<Map<string, string>>(
    new Map<string, string>()
  );
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    console.log('hello?');
    console.log((controller as any).scenarios);
    setScenarios((controller as any).scenarios);
    (controller as any).observeScenarios(() => {
      setScenarios((controller as any).scenarios);
    });
  }, [controller, setScenarios]);

  useUndo(controller);
  const [showRecovery, unsetTimer] = useRecoverNotebook();

  const tab = useMemo(() => {
    const selectedTab = tabs.find((t) => t.id === tabId);

    if (selectedTab) {
      return selectedTab;
    }

    return tabs.at(0);
  }, [tabId, tabs]);

  if (!tab) {
    if (showRecovery) {
      if (readOnly) {
        throw new Error('Readonly user, notebook is broken.');
      }
      return <InfiniteLoadingWarning />;
    }
    return <EditorPlaceholder />;
  }

  unsetTimer();
  const subEditor = controller.getTabEditor(tab.id);
  const titleEditor = controller.getTitleEditor();

  return (
    <EditorIdContext.Provider value={notebookId}>
      <div
        css={{
          position: 'fixed',
          background: 'red',
          bottom: 0,
          zIndex: 1000,
          padding: 20,
          right: 0,
          width: 500,
          minHeight: 200,
          color: 'yellow',
          fontFamily: 'monospace',
          table: {
            width: '100%',
          },
          input: {
            background: 'none',
            border: 'solid 1px white',
          },
        }}
      >
        <h2>Scenarios</h2>
        <table>
          <tbody>
            {[...scenarios.entries()].map(([key, value]) => (
              <tr key={key}>
                <td>{key}</td>
                <td>{value}</td>
                <td>
                  <input
                    type="radio"
                    name="scenario"
                    value={key}
                    onChange={(e) => {
                      (controller as any).setActiveScenario(e.target.value);
                    }}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <form
          ref={formRef}
          onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(formRef.current ?? undefined);
            const name = formData.get('varName') as string;
            const value = formData.get('varValue') as string;

            (controller as any).setScenario(name, value);
          }}
        >
          <input type="text" name="varName" />
          <input type="number" name="varValue" />
          <button type="submit">Add</button>
        </form>
      </div>
      <Editor
        key={tab.id}
        notebookId={notebookId}
        workspaceId={workspaceId}
        readOnly={readOnly}
        loaded={loaded}
        editor={subEditor}
        tabIndex={tabs.findIndex((t) => t.id === tab.id)}
        titleEditor={
          <TitleEditor
            tab={tab.id}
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
    captureException(
      new Error('Infinite notebook loading, users notebook has no content')
    );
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
