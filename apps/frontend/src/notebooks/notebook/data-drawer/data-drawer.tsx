import { Computer } from '@decipad/computer-interfaces';
import { EditorController } from '@decipad/notebook-tabs';
import { FC, ReactNode, useRef, useState } from 'react';
import { useCreatingDataDrawer, useEditingDataDrawer } from './editor';
import { DataDrawerContext, DataDrawerEditorValue } from './types';
import {
  DataDrawerCloseButton,
  DataDrawerDragWrapper,
  DataDrawerWrapper,
  DragPill,
} from './styles';
import { Close } from 'libs/ui/src/icons';
import { p13Bold, p14Bold } from '@decipad/ui';
import { Plate, PlateContent } from '@udecode/plate-common';

const DataDrawerResizer: FC = () => {
  const [initialHeight, setInitialHeight] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const ref = useRef<HTMLDivElement>(null);

  const onDragStart = () => {};

  return (
    <DragPill ref={ref} onDragStart={onDragStart}>
      <div />
    </DragPill>
  );
};

export const DataDrawerComponent: FC<{
  computer: Computer;
  controller: EditorController;
  children: ReactNode;
  onClose: () => void;
  title: string;
  isEditing: boolean;
}> = ({ computer, controller, children, onClose, title, isEditing }) => {
  return (
    <DataDrawerContext.Provider value={{ computer, controller, isEditing }}>
      <DataDrawerDragWrapper>
        <DataDrawerResizer />
        <DataDrawerWrapper>
          <div>
            <p css={p14Bold}>{title}</p>
            <DataDrawerCloseButton onClick={onClose}>
              <Close />
            </DataDrawerCloseButton>
          </div>
          {children}
        </DataDrawerWrapper>
      </DataDrawerDragWrapper>
    </DataDrawerContext.Provider>
  );
};

type EditVariableDataDrawerProps = {
  editingId: string;
};

export const EditVariableDataDrawer: FC<EditVariableDataDrawerProps> = ({
  editingId,
}) => {
  const { block, codeEditor, ref } = useEditingDataDrawer(editingId);

  if (block == null) {
    return <div>Loading...</div>;
  }

  return (
    <div ref={ref}>
      <Plate<DataDrawerEditorValue> editor={codeEditor}>
        <PlateContent />
      </Plate>
    </div>
  );
};

const CreateVariableError: FC<{
  error: ReturnType<typeof useCreatingDataDrawer>['error'];
}> = ({ error }) => {
  switch (error) {
    case 'var-exists':
      return <p css={p13Bold}>This variable already exists.</p>;
    case 'empty-name':
      return <p css={p13Bold}>The variable must have a name.</p>;
    default:
      return null;
  }
};

export const CreateVariableDataDrawer: FC = () => {
  const { codeEditor, error, ref } = useCreatingDataDrawer();

  return (
    <div ref={ref}>
      <Plate<DataDrawerEditorValue> editor={codeEditor}>
        <PlateContent />
      </Plate>
      <footer>
        <CreateVariableError error={error} />
      </footer>
    </div>
  );
};
