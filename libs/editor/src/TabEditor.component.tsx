import type { ComponentProps, FC, PropsWithChildren } from 'react';
import { useMemo, useEffect, useState, useRef } from 'react';
import { Editor } from './Editor.component';
import { useRouteParams } from 'typesafe-routes/react-router';
import { notebooks } from '@decipad/routing';
import type { TabEditorContextValue } from '@decipad/react-contexts';
import {
  EditorIdContext,
  TabEditorContext,
  useNotebookMetaData,
} from '@decipad/react-contexts';
import { TitleEditor } from './TitleEditor.component';
import { useUndo } from './hooks/useUndo';
import type {
  AnyElement,
  MinimalRootEditorWithEventsAndTabsAndUndoAndTitleEditorAndScenarios,
  WithScenarios,
} from '@decipad/editor-types';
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
import { nanoid } from 'nanoid';
import { captureException } from '@decipad/remote-computer';
import { withReact } from 'slate-react';

type TabEditorComponentProps = Omit<
  ComponentProps<typeof Editor>,
  'editor' | 'tabIndex' | 'titleEditor'
> & {
  controller: MinimalRootEditorWithEventsAndTabsAndUndoAndTitleEditorAndScenarios;
};

/**
 * We should initialize all tab editors first of all.
 * and then render them instead of doing this here.
 */

export const TabEditorComponent: FC<
  PropsWithChildren<TabEditorComponentProps>
> = ({ children, controller, readOnly, notebookId, workspaceId, loaded }) => {
  const { tab: tabId } = useRouteParams(notebooks({}).notebook);
  const tabs = useTabs(readOnly);
  const [scenarios, setScenarios] = useState<WithScenarios['scenarios']>(
    controller.scenarios
  );
  const [activeScenario, setActiveScenario] = useState(
    controller.activeScenario
  );

  useEffect(() => {
    setScenarios(controller.scenarios);
    controller.observeScenarios(() => {
      setScenarios(controller.scenarios);
      setActiveScenario(controller.activeScenario);
    });
  }, [controller, setScenarios, setActiveScenario]);

  useUndo(controller);
  const [showRecovery, unsetTimer] = useRecoverNotebook();

  const tab = useMemo(() => {
    const selectedTab = tabs.find((t) => t.id === tabId);

    if (selectedTab) {
      return selectedTab;
    }

    return tabs.at(0);
  }, [tabId, tabs]);

  const titleEditor = useMemo(
    () => withReact(controller.getTitleEditor()),
    [controller]
  );

  const tabEditorContextValue: TabEditorContextValue = useMemo(
    () => ({
      tabIndex: tab ? tabs.findIndex((t) => t.id === tab.id) : -1,
    }),
    [tab, tabs]
  );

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

  return (
    <EditorIdContext.Provider value={notebookId}>
      <TabEditorContext.Provider value={tabEditorContextValue}>
        <div
          css={{
            position: 'fixed',
            background: cssVarHex('backgroundHeavy'),
            top: 70,
            zIndex: 1000,
            padding: 20,
            right: 23,
            borderRadius: 5,
            minHeight: 200,
            table: {
              width: '100%',
            },
            input: {
              background: 'none',
            },
          }}
        >
          <h2>Scenarios</h2>
          <br />
          {Object.entries(scenarios).map(([scenarioId, scenario]) => {
            return (
              <div
                key={scenarioId}
                css={{
                  // border: 'solid 1px white',
                  padding: 10,
                  borderRadius: 10,
                  marginBottom: 20,
                  background: cssVar('backgroundAccent'),
                  border:
                    scenarioId === activeScenario ? `solid 1px white` : 'none',
                }}
              >
                <h3>
                  <label htmlFor={scenarioId + '_scenario'}>
                    <input
                      type="radio"
                      id={scenarioId + '_scenario'}
                      checked={scenarioId === controller.activeScenario}
                      onChange={() => {
                        controller.setActiveScenario(scenarioId);
                      }}
                    />{' '}
                    <input
                      type="text"
                      value={scenario.name}
                      placeholder="Unnamed scenario"
                      onChange={(e) => {
                        controller.setScenarioName(scenarioId, e.target.value);
                      }}
                    />
                  </label>
                </h3>
                <Button
                  onClick={() => {
                    controller.deleteScenario(scenarioId);
                  }}
                >
                  Delete
                </Button>
              </div>
            );
          })}
          <button
            onClick={() => {
              const scenarioId = nanoid();
              controller.createScenario(scenarioId);
            }}
          >
            New Scenario
          </button>
        </div>
        <Editor
          key={tab.id}
          notebookId={notebookId}
          workspaceId={workspaceId}
          readOnly={readOnly}
          loaded={loaded}
          editor={subEditor}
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
      </TabEditorContext.Provider>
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
