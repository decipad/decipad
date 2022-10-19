import { DocSyncEditor } from '@decipad/docsync';
import { MyEditor } from '@decipad/editor-types';
import {
  StarterChecklistStateChange,
  OverrideWritableContext,
  CreatingAccountContext,
} from '@decipad/react-contexts';
import { notebooks, useRouteParams } from '@decipad/routing';
import {
  EditorPlaceholder,
  LoadingLogo,
  NotebookIconPlaceholder,
  NotebookPage,
  TopbarPlaceholder,
} from '@decipad/ui';
import {
  FC,
  lazy,
  useCallback,
  useRef,
  useState,
  useMemo,
  useEffect,
  useContext,
} from 'react';
import {
  useRenameNotebookMutation,
  useFulfilGoalMutation,
  useUpdateUserMutation,
  useUserQuery,
} from '../../graphql';
import { ErrorPage, Frame } from '../../meta';
import { AuthThing } from './AuthThing';
import { useAnimateMutations } from './hooks/useAnimateMutations';
import { useNotebookStateAndActions } from './hooks/useNotebookStateAndActions';
import { LeftThing } from './LeftThing';

const loadTopbar = () =>
  import(/* webpackChunkName: "notebook-topbar" */ './Topbar');
const Topbar = lazy(loadTopbar);
const loadEditorIcon = () =>
  import(/* webpackChunkName: "notebook-editor-icon" */ './EditorIcon');
const EditorIcon = lazy(loadEditorIcon);
const loadEditor = () =>
  import(/* webpackChunkName: "notebook-editor" */ './Editor');
const Editor = lazy(loadEditor);

// prefetch
loadTopbar().then(loadEditorIcon).then(loadEditor);

const Notebook: FC = () => {
  const [editor, setEditor] = useState<MyEditor | undefined>();
  const [docsync, setDocsync] = useState<DocSyncEditor | undefined>();

  const {
    notebook: { id: notebookId },
    secret,
  } = useRouteParams(notebooks({}).notebook);

  const {
    error,
    notebook,
    initialState,
    connectionParams,
    hasLocalChanges,
    isReadOnly,
    isPublic,
    icon,
    iconColor,
    updateIcon,
    updateIconColor,
    duplicate,
    removeLocalChanges,
    setNotebookPublic,
  } = useNotebookStateAndActions({
    notebookId,
    editor,
    docsync,
  });

  const [checklistResult] = useUserQuery();

  const checklistState = checklistResult.data?.selfFulfilledGoals;
  const checklistHide = checklistResult.data?.self?.hideChecklist;

  const [, renameNotebook] = useRenameNotebookMutation();
  const [, createGoal] = useFulfilGoalMutation();
  const [, updateUser] = useUpdateUserMutation();

  const handleChecklistStateChange = useCallback(
    (props: StarterChecklistStateChange) => {
      if (props.type === 'newGoal') {
        createGoal({
          props: {
            goalName: props.goalName,
          },
        }).catch((err) => console.warn(err));
      } else {
        updateUser({
          props: {
            hideChecklist: true,
          },
        }).catch((err) => console.warn(err));
      }
    },
    [createGoal, updateUser]
  );

  const duplicateNotebook = useCallback(() => {
    handleChecklistStateChange({
      type: 'newGoal',
      goalName: 'Duplicate this notebook',
    });
    duplicate();
  }, [handleChecklistStateChange, duplicate]);

  const setNotebookPublicCallback = useCallback(
    (state: boolean) => {
      handleChecklistStateChange({
        type: 'newGoal',
        goalName: 'Share this notebook',
      });
      setNotebookPublic(state);
    },
    [handleChecklistStateChange, setNotebookPublic]
  );

  const { overrideWritable } = useContext(OverrideWritableContext);

  useAnimateMutations();

  if (error) {
    if (/no such/i.test(error?.message))
      return <ErrorPage Heading="h1" wellKnown="404" />;
    if (/forbidden/i.test(error?.message)) {
      return <ErrorPage Heading="h1" wellKnown="403" />;
    }
    throw error;
  }

  return (
    <Frame
      Heading="h1"
      title={notebook?.name ?? ''}
      suspenseFallback={<LoadingLogo />}
    >
      <NotebookPage
        notebook={
          <Frame
            Heading="h1"
            title={null}
            suspenseFallback={<EditorPlaceholder />}
          >
            {!overrideWritable && (
              <LeftThing
                css={{
                  position: 'absolute',
                  left: '50%',
                  top: '114px',
                  transform: 'translateX(-50%)',
                  marginLeft: '-480px',
                }}
              />
            )}
            <Editor
              notebookTitle={notebook?.name ?? ''}
              onNotebookTitleChange={(newName) => {
                renameNotebook({
                  id: notebookId,
                  name: newName,
                });
              }}
              notebookId={notebookId}
              readOnly={isReadOnly}
              secret={secret}
              connectionParams={connectionParams}
              initialState={initialState}
              onEditor={setEditor}
              onDocsync={setDocsync}
              checklistState={{
                goals: !checklistState ? [] : checklistState,
                nonEditorGoals: {
                  shared: isPublic,
                },
                hide: !!checklistHide,
              }}
              onChecklistStateChange={handleChecklistStateChange}
            />
          </Frame>
        }
        notebookIcon={
          <Frame
            Heading="h1"
            title={null}
            suspenseFallback={<NotebookIconPlaceholder />}
          >
            <EditorIcon
              color={iconColor ?? 'Catskill'}
              icon={icon ?? 'Rocket'}
              onChangeIcon={updateIcon}
              onChangeColor={updateIconColor}
              readOnly={isReadOnly}
            />
          </Frame>
        }
        topbar={
          <Frame
            Heading="h1"
            title={null}
            suspenseFallback={<TopbarPlaceholder />}
          >
            <Topbar
              notebookId={notebookId}
              notebook={notebook}
              isNotebookPublic={isPublic}
              hasLocalChanges={hasLocalChanges}
              duplicateNotebook={duplicateNotebook}
              removeLocalChanges={removeLocalChanges}
              setNotebookPublic={setNotebookPublicCallback}
            />
          </Frame>
        }
      />
    </Frame>
  );
};

export default function NotebookWritableSwitchWrapper() {
  const [overrideWritable, setOverrideWritable] = useState(false);
  // const prevOverrideWritable = useRef(overrideWritable);
  const [instructionsModal, setInstructionsModal] = useState(false);

  /*
  useEffect(() => {
    if (overrideWritable && prevOverrideWritable.current === false) {
      setInstructionsModal(true);
    }

    prevOverrideWritable.current = overrideWritable;
  }, [overrideWritable]);
  */

  const [creatingAccount, setCreatingAccount] = useState(false);
  const prevCreatingAccount = useRef(creatingAccount);
  useEffect(() => {
    if (creatingAccount && prevCreatingAccount.current === false) {
      setCreatingAccount(true);
    }

    prevCreatingAccount.current = creatingAccount;
  }, [creatingAccount]);

  /* eslint-disable no-alert */

  return (
    <CreatingAccountContext.Provider
      value={useMemo(
        () => ({ creatingAccount, setCreatingAccount }),
        [creatingAccount]
      )}
    >
      <OverrideWritableContext.Provider
        value={useMemo(
          () => ({ overrideWritable, setOverrideWritable }),
          [overrideWritable]
        )}
      >
        {instructionsModal && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              background: 'rgba(0,0,0,0.3)',
              zIndex: 420,
            }}
            onClick={() => setInstructionsModal(false)}
          >
            <div
              style={{ background: 'white' }}
              onClick={(e) => e.stopPropagation()}
            >
              I am instructions modal
              <button onClick={() => setInstructionsModal(false)}>
                Close instructions modal
              </button>
            </div>
          </div>
        )}
        {creatingAccount && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              background: 'rgba(0,0,0,0.3)',
              zIndex: 420,
            }}
            onClick={() =>
              alert(
                'And now an account is created\n\nThank you for coming to our TED talk.'
              )
            }
          >
            <div
              onClick={(e) => {
                e.stopPropagation();
                document.body.innerHTML = `<center><p><p><p><h1 style="width:20ch; font-size: 5em; margin-top: 10rem">Thank you<br>for coming to our TED talk<br><br>❤️ 🧡 💛 💚 💙 💜 🖤<br><br>🤡🔪`;
              }}
            >
              <AuthThing />
            </div>
          </div>
        )}
        <Notebook key={String(overrideWritable)} />
      </OverrideWritableContext.Provider>
    </CreatingAccountContext.Provider>
  );
}
