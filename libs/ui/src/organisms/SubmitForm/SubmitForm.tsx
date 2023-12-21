import {
  MyElement,
  PlateComponent,
  SubmitForm as SubmitFormType,
  useTEditorRef,
} from '@decipad/editor-types';
import { DraggableBlock } from '../DraggableBlock/DraggableBlock';
import {
  ComponentProps,
  FC,
  ReactNode,
  useCallback,
  useEffect,
  useState,
} from 'react';
import {
  PermissionType,
  useGetNotebookMetaQuery,
  useWorkspaceSecrets,
} from '@decipad/graphql-client';
import { Button } from '../../atoms';
import {
  useCurrentWorkspaceStore,
  useNotebookId,
} from '@decipad/react-contexts';
import { BackendUrl } from '@decipad/utils';
import { setNodes } from 'slate';
import { useNodePath, usePathMutatorCallback } from '@decipad/editor-hooks';

type SubmitFormProps = PlateComponent<{
  draggableBlock: FC<
    ComponentProps<typeof DraggableBlock> & {
      readonly element: MyElement;
      readonly children: ReactNode;
    }
  >;
  onDrop?: any;
}>;

const DocumentOwnerUI = ({
  targetUrl,
  setTargetUrl,
  secrets,
}: {
  targetUrl: string | undefined;
  setTargetUrl: (e: string) => void;
  secrets: {
    id: string;
    name: string;
  }[];
}) => {
  return (
    <>
      <label htmlFor="">Zap</label>
      {/* Secrets dropdown  */}
      <select
        name="secrets"
        value={targetUrl}
        onChange={(e) => setTargetUrl(e.target.value)}
      >
        <option value="">Select a target url</option>
        {secrets.map((s) => (
          <option value={s.id}>{s.name}</option>
        ))}
      </select>
      <p>{secrets.find((s) => s.id === targetUrl)?.name || ''}</p>
    </>
  );
};

const DocumentGuestUI = ({
  email,
  setEmail,
  submitData,
}: {
  email: string;
  setEmail: (e: string) => void;
  submitData: () => void;
}) => {
  return (
    <>
      <label htmlFor="">Email</label>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <Button onClick={submitData}>Submit</Button>
    </>
  );
};

export const SubmitForm: SubmitFormProps = ({
  draggableBlock: Draggable,
  onDrop,
  ...props
}) => {
  const { children, element } = props;
  const [email, setEmail] = useState('');
  const {
    workspaceInfo: { id: workspaceId },
  } = useCurrentWorkspaceStore();
  if (!workspaceId) return null;
  const { secrets } = useWorkspaceSecrets(workspaceId);
  if (!secrets) return null;
  const notebookId = useNotebookId();
  secrets;
  const [meta] = useGetNotebookMetaQuery({
    variables: { id: notebookId },
  });

  const isReadOnly =
    meta.data?.getPadById?.myPermissionType === PermissionType.Read ||
    meta.data?.getPadById?.myPermissionType == null;

  const proxyUrl = BackendUrl.fetchProxy(notebookId).toString();

  const editor = useTEditorRef();

  const path = useNodePath(element);

  const updatePath = usePathMutatorCallback(
    editor,
    path,
    'endpointUrlSecretName',
    'submit form'
  );
  const secret = secrets.find((s) => s.id === element?.endpointUrlSecretName);
  console.log('secret', secret);
  const submitData = useCallback(() => {
    if (!secret) return;
    fetch(proxyUrl, {
      method: 'POST',
      body: JSON.stringify({
        body: JSON.stringify({ email, pad_data: { a: 5 } }),
        isBase64Encoded: false,
        method: 'POST',
        url: `{{{secrets.${secret?.name}}}}`,
      }),
    });
  }, [element, email]);

  return (
    <Draggable
      blockKind="media"
      element={element as SubmitFormType}
      onDrop={onDrop}
    >
      <div contentEditable={false}>
        {/* {isReadOnly ? ( */}
        <DocumentGuestUI
          email={email}
          setEmail={setEmail}
          submitData={submitData}
        />
        {/* ) : ( */}
        <DocumentOwnerUI
          targetUrl={element?.endpointUrlSecretName as string}
          setTargetUrl={updatePath}
          secrets={secrets}
        />
        {/* )} */}
      </div>
      {children}
    </Draggable>
  );
};
