import {
  MyElement,
  PlateComponent,
  SubmissionForm,
} from '@decipad/editor-types';
import { DraggableBlock } from '../DraggableBlock/DraggableBlock';
import { ComponentProps, FC, ReactNode, useCallback, useState } from 'react';
import { Button } from '../../atoms';
import { useNotebookId } from '@decipad/react-contexts';
import { BackendUrl } from '@decipad/utils';

type SubmitFormProps = PlateComponent<{
  draggableBlock: FC<
    ComponentProps<typeof DraggableBlock> & {
      readonly element: MyElement;
      readonly children: ReactNode;
    }
  >;
  onDrop?: any;
}>;

export const SubmitForm: SubmitFormProps = ({
  draggableBlock: Draggable,
  onDrop,
  ...props
}) => {
  const { children, element } = props;
  const [email, setEmail] = useState('');
  const [zap, setZap] = useState('');
  const notebookId = useNotebookId();
  const proxyUrl = BackendUrl.fetchProxy(notebookId).toString();

  const submitData = useCallback(() => {
    // https://hooks.zapier.com/hooks/catch/17335923/3azesf3/
    fetch(proxyUrl, {
      method: 'POST',
      body: JSON.stringify({
        body: JSON.stringify({ email, pad_data: { a: 5 } }),
        isBase64Encoded: false,
        method: 'POST',
        url: zap,
      }),
    });
  }, [zap, email]);

  return (
    <Draggable
      blockKind="media"
      element={element as SubmissionForm}
      onDrop={onDrop}
    >
      <div contentEditable={false}>
        <label htmlFor="">Zap</label>
        <input
          type="text"
          value={zap}
          onChange={(e) => setZap(e.target.value)}
        />
        <br />
        <br />
        <label htmlFor="">Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Button type="primary" onClick={submitData}>
          Submit
        </Button>
      </div>
      {children}
    </Draggable>
  );
};
