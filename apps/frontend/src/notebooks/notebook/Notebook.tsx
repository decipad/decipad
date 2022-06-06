import { DocSyncEditor } from '@decipad/docsync';
import { MyEditor } from '@decipad/editor-types';
import { serializeDocument } from '@decipad/editor-utils';
import { Notebook } from '@decipad/notebook';
import { notebooks, useRouteParams } from '@decipad/routing';
import {
  ComponentProps,
  FC,
  lazy,
  useCallback,
  useEffect,
  useState,
} from 'react';
import { useMutation, useQuery } from 'urql';
import { parseIconColorFromIdentifier } from '../../utils/parseIconColorFromIdentifier';
import {
  DUPLICATE_NOTEBOOK,
  GET_NOTEBOOK_BY_ID,
  GET_WORKSPACES,
  SHARE_NOTEBOOK_WITH_SECRET,
  UNSHARE_NOTEBOOK_WITH_SECRET,
  UPDATE_NOTEBOOK_ICON,
} from './queries';

const loadTopbar = () =>
  import(/* webpackChunkName: "editor-topbar" */ './Topbar');
const Topbar = lazy(loadTopbar);

const loadEditorIcon = () =>
  import(/* webpackChunkName: "editor-icon" */ './EditorIcon');
const EditorIcon = lazy(loadEditorIcon);

type Icon = ComponentProps<typeof EditorIcon>['icon'];
type IconColor = ComponentProps<typeof EditorIcon>['color'];

const NotebookPage: FC = () => {
  const [editor, setEditor] = useState<MyEditor | undefined>();
  const [docsync, setDocsync] = useState<DocSyncEditor | undefined>();
  const [sharingSecret, setSharingSecret] = useState('');
  const [icon, setIcon] = useState<Icon>('Rocket');
  const [iconColor, setIconColor] = useState<IconColor>('Catskill');

  const {
    notebook: { id: notebookId },
    secret,
  } = useRouteParams(notebooks({}).notebook);

  const [result] = useQuery({
    query: GET_NOTEBOOK_BY_ID,
    variables: { id: notebookId },
  });
  const updateNotebookIcon = useMutation(UPDATE_NOTEBOOK_ICON)[1];

  const { data } = result;
  const { getPadById: notebook } = data;

  const isReadOnly = notebook.myPermissionType === 'READ';

  const onIconChange = useCallback(
    (newIcon: string) => {
      updateNotebookIcon({
        variables: {
          id: notebookId,
          icon: newIcon,
        },
      });
    },
    [notebookId, updateNotebookIcon]
  );

  const onIconColorChange = useCallback(
    (newIconColor: string) => {
      setIconColor(newIconColor as IconColor);
      updateNotebookIcon({
        variables: {
          id: notebookId,
          icon: `${icon}-${newIconColor}`,
        },
      });
    },
    [icon, notebookId, updateNotebookIcon]
  );

  const unshareNotebook = useMutation(UNSHARE_NOTEBOOK_WITH_SECRET)[1];
  const shareNotebook = useMutation(SHARE_NOTEBOOK_WITH_SECRET)[1];

  // Set the share toggle button to be active if the notebook has secrets
  useEffect(() => {
    if (notebook && notebook.access.secrets[0]?.secret) {
      setSharingSecret(notebook.access.secrets[0].secret);
    } else {
      setSharingSecret('');
    }

    const { newIcon, newIconColor, ok } = parseIconColorFromIdentifier(
      notebook?.icon
    );

    if (ok && newIcon && newIconColor) {
      setIcon(newIcon as Icon);
      setIconColor(newIconColor as IconColor);
    }
  }, [notebook]);

  const onShareToggleClick = useCallback(async () => {
    if (sharingSecret) {
      unshareNotebook({
        id: notebookId,
        secret: sharingSecret,
      });
      setSharingSecret('');
    } else {
      await shareNotebook({
        id: notebookId,
        permissionType: notebook.myPermissionType,
        canComment: false,
      });
    }
  }, [
    shareNotebook,
    sharingSecret,
    unshareNotebook,
    notebookId,
    notebook.myPermissionType,
  ]);

  const [workspaces] = useQuery({
    query: GET_WORKSPACES,
  });
  const duplicateNotebook = useMutation(DUPLICATE_NOTEBOOK)[1];

  const onDuplicateNotebook = useCallback(async () => {
    const [firstWorkspace] = workspaces.data.workspaces;

    if (!editor) {
      return;
    }
    const duplicateParams = {
      id: notebookId,
      targetWorkspace: firstWorkspace.id,
      document: serializeDocument(editor),
    };
    duplicateNotebook({
      variables: duplicateParams,
    });
  }, [duplicateNotebook, editor, notebookId, workspaces]);

  const onRevertChanges = useCallback(async () => {
    await docsync?.removeLocalChanges();
    window.location.reload();
  }, [docsync]);

  // TODO lazy load Notebook
  return (
    <Notebook
      notebookId={notebookId}
      readOnly={isReadOnly}
      secret={secret}
      onEditor={setEditor}
      onDocsync={setDocsync}
      icon={
        <EditorIcon
          color={iconColor}
          icon={icon}
          onChangeIcon={(newIcon) => {
            setIcon(newIcon as Icon);
            onIconChange(`${newIcon}-${iconColor}`);
          }}
          onChangeColor={onIconColorChange}
        />
      }
      topbar={
        <Topbar
          workspace={workspaces.data.workspaces[0]}
          notebook={notebook}
          usersWithAccess={notebook.access.users}
          permission={notebook.myPermissionType}
          sharingSecret={sharingSecret}
          onToggleShare={onShareToggleClick}
          onRevertChanges={onRevertChanges}
          onDuplicateNotebook={onDuplicateNotebook}
        />
      }
    />
  );
};

export default NotebookPage;
