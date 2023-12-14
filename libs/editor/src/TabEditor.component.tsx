import {
  ComponentProps,
  FC,
  useMemo,
  useEffect,
  useState,
  useRef,
} from 'react';
import { findNode, TNodeEntry } from '@udecode/plate-common';
import { Editor } from './Editor.component';
import { useRouteParams } from 'typesafe-routes/react-router';
import { notebooks } from '@decipad/routing';
import { EditorIdContext, useNotebookMetaData } from '@decipad/react-contexts';
import { TitleEditor } from './TitleEditor.component';
import { useUndo } from './hooks/useUndo';
import {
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
import { captureException } from '@decipad/computer';
import { nanoid } from 'nanoid';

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

export const TabEditorComponent: FC<TabEditorComponentProps> = ({
  controller,
  readOnly,
  notebookId,
  workspaceId,
  loaded,
}) => {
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
      console.log('Scenarios changed, updating');
      setScenarios(controller.scenarios);
      setActiveScenario(controller.activeScenario);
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
          width: '100vw',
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
                border: '6px dashed white',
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
              <br />
              <table>
                <tbody>
                  {Object.entries(scenario.suggestions).map(([key, value]) => {
                    const entry = findNode<AnyElement>(subEditor, {
                      match: { id: key },
                      block: true,
                    });
                    const varName = entry?.[0].children?.[0].children[0].text;

                    return (
                      <tr key={key}>
                        <td>{varName}</td>
                        <td>
                          <input
                            type="text"
                            value={value}
                            onChange={(e) => {
                              controller.setSuggestion(
                                scenarioId,
                                key,
                                e.target.value
                              );
                            }}
                          />
                        </td>
                        <td>
                          <button
                            onClick={() => {
                              controller.deleteSuggestion(scenarioId, key);
                            }}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <br />
              <button
                onClick={() => {
                  controller.deleteScenario(scenarioId);
                }}
              >
                Delete scenario
              </button>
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
