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
import {
  PermissionType,
  useDuplicateNotebookMutation,
  useGetNotebookByIdQuery,
  useGetWorkspacesIDsQuery,
  useShareNotebookWithSecretMutation,
  useUnshareNotebookWithSecretMutation,
  useUpdateNotebookIconMutation,
} from '../../graphql/generated';
import { ErrorPage } from '../../meta';
import { Loading } from '../../meta/Loading';
import { parseIconColorFromIdentifier } from '../../utils/parseIconColorFromIdentifier';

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

  const [result] = useGetNotebookByIdQuery({ variables: { id: notebookId } });
  const updateNotebookIcon = useUpdateNotebookIconMutation()[1];

  const { data, error, fetching } = result;

  const isReadOnly = data?.getPadById?.myPermissionType === 'READ';

  const onIconChange = useCallback(
    (newIcon: string) => {
      updateNotebookIcon({
        id: notebookId,
        icon: newIcon,
      });
    },
    [notebookId, updateNotebookIcon]
  );

  const onIconColorChange = useCallback(
    (newIconColor: string) => {
      setIconColor(newIconColor as IconColor);
      updateNotebookIcon({
        id: notebookId,
        icon: `${icon}-${newIconColor}`,
      });
    },
    [icon, notebookId, updateNotebookIcon]
  );

  const unshareNotebook = useUnshareNotebookWithSecretMutation()[1];
  const shareNotebook = useShareNotebookWithSecretMutation()[1];

  // Set the share toggle button to be active if the notebook has secrets
  useEffect(() => {
    if (data?.getPadById && data.getPadById?.access.secrets[0]?.secret) {
      setSharingSecret(data.getPadById.access.secrets[0].secret);
    } else {
      setSharingSecret('');
    }

    const { newIcon, newIconColor, ok } = parseIconColorFromIdentifier(
      data?.getPadById?.icon
    );

    if (ok && newIcon && newIconColor) {
      setIcon(newIcon as Icon);
      setIconColor(newIconColor as IconColor);
    }
  }, [data]);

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
        permissionType: data?.getPadById?.myPermissionType as PermissionType,
        canComment: false,
      });
    }
  }, [shareNotebook, sharingSecret, unshareNotebook, notebookId, data]);

  const [workspaces] = useGetWorkspacesIDsQuery();
  const duplicateNotebook = useDuplicateNotebookMutation()[1];

  const onDuplicateNotebook = useCallback(async () => {
    if (workspaces.data) {
      const [firstWorkspace] = workspaces.data.workspaces;

      if (!editor) {
        return;
      }
      duplicateNotebook({
        id: notebookId,
        targetWorkspace: firstWorkspace.id,
        document: serializeDocument(editor),
      });
    }
  }, [duplicateNotebook, editor, notebookId, workspaces]);

  const onRevertChanges = useCallback(async () => {
    await docsync?.removeLocalChanges();
    window.location.reload();
  }, [docsync]);

  if (error) {
    return <ErrorPage Heading="h1" wellKnown="404" />;
  }

  if (fetching) {
    return <Loading />;
  }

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
        <>
          {data?.getPadById && workspaces.data && (
            <Topbar
              workspace={workspaces.data.workspaces[0]}
              notebook={data.getPadById}
              usersWithAccess={data.getPadById?.access.users}
              permission={data.getPadById?.myPermissionType}
              sharingSecret={sharingSecret}
              onToggleShare={onShareToggleClick}
              onRevertChanges={onRevertChanges}
              onDuplicateNotebook={onDuplicateNotebook}
            />
          )}
        </>
      }
    />
  );
};

export default NotebookPage;
