import { Computer } from '@decipad/computer-interfaces';
import { EditorController } from '@decipad/notebook-tabs';
import { FC, ReactNode, memo, useEffect, useMemo } from 'react';
import {
  CREATING_VARIABLE_INITIAL_VALUE,
  useCreatingDataDrawer,
  useEditingDataDrawer,
} from './editor';
import {
  DataDrawerContext,
  DataDrawerCreatingCallback,
  DataDrawerEditorValue,
} from './types';
import {
  CreateVariableWrapper,
  DataDrawerCloseButton,
  DataDrawerDragWrapper,
  DataDrawerFormulaHelperWrapper,
  DataDrawerKeysWrapper,
  DataDrawerWrapper,
  DragPill,
  ErrorParagraph,
  HotKey,
} from './styles';
import { Close, Home } from 'libs/ui/src/icons';
import { p14Medium, SegmentButtons, Toggle } from '@decipad/ui';
import { Plate, PlateContent, focusEditorEdge } from '@udecode/plate-common';
import { useNotebookWithIdState } from '@decipad/notebook-state';
import { useNotebookMetaData } from '@decipad/react-contexts';
import {
  DataTabWorkspaceResultElement,
  ELEMENT_DATA_TAB_WORKSPACE_RESULT,
  useMyEditorRef,
} from '@decipad/editor-types';
import { useUpsertWorkspaceNumberMutation } from '@decipad/graphql-client';
import { assert } from '@decipad/utils';
import { useToast } from '@decipad/toast';
import { encodeResultToBuffer } from '@decipad/compute-backend-js';
import { DATA_TAB_INDEX } from 'libs/notebook-tabs/src/constants';
import { nanoid } from 'nanoid';

type DataDrawerResizerProps = {
  height: number;
  onCommitNewHeigfht: (_height: number) => void;
};

const DataDrawerResizer: FC<DataDrawerResizerProps> = ({
  height,
  onCommitNewHeigfht,
}) => {
  return (
    <DragPill
      onMouseDown={(e) => {
        const startY = e.clientY;
        const startHeight = height;

        const onMouseMove = (moveEvent: MouseEvent) => {
          const newHeight = startHeight - (moveEvent.clientY - startY);
          onCommitNewHeigfht(newHeight);
        };

        const onMouseUp = () => {
          window.removeEventListener('mousemove', onMouseMove);
          window.removeEventListener('mouseup', onMouseUp);
        };

        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseup', onMouseUp);
      }}
    >
      <div />
    </DragPill>
  );
};

const HotKeys: FC<{ isEditing: boolean }> = ({ isEditing }) => {
  if (isEditing) {
    return (
      <footer>
        Press <HotKey>Esc</HotKey> to dismiss <HotKey>Del</HotKey> to delete
      </footer>
    );
  }

  return (
    <footer>
      Press <HotKey>Enter</HotKey> to save <HotKey>Escape</HotKey> to dismiss
    </footer>
  );
};

// TODO: this is no longer a very good interface.
type DataDrawerComponentProps = {
  workspaceId: string;
  computer: Computer;
  controller: EditorController;
  children: ReactNode;
  onClose: () => void;
  title: string;
  isEditing: boolean;
  editingId?: string;
};

export const DataDrawerComponent: FC<DataDrawerComponentProps> = ({
  computer,
  controller,
  children,
  onClose,
  title,
  isEditing,
  editingId,
  workspaceId,
}) => {
  const [height, setHeight] = useNotebookWithIdState(
    (s) => [s.height, s.setHeight] as const
  );

  const [sidebarComponent, pushSidebar, popSidebar] = useNotebookMetaData(
    (s) => [s.sidebarComponent, s.pushSidebar, s.popSidebar]
  );

  const [, upsertWorkspaceNumber] = useUpsertWorkspaceNumberMutation();

  const toast = useToast();

  //
  // WIP:
  //
  // Just save the name of the variable and ignore clashes right now.
  // In the future, we want the user to select a name specific to the
  // workspace.
  //
  const onSaveToWorkspace = async () => {
    debugger;
    assert(
      editingId != null,
      'editingID cannot be null when trying to save an existing number.'
    );

    const result = computer.getBlockIdResult(editingId);
    const varName = computer.getSymbolDefinedInBlock(editingId);
    assert(result != null && varName != null);

    if (result.type === 'identified-error') {
      toast.warning('Sorry, this result appears to have an error.');
      return;
    }

    const resultBytes = await encodeResultToBuffer(result.result);
    const base64Result = Buffer.from(resultBytes.buffer).toString('base64');

    const res = await upsertWorkspaceNumber({
      workspaceId,
      workspaceNumber: { name: varName, encoding: base64Result },
    });

    // TODO: pass ID to graphql. Or have it return other stuff.
    const workspaceNumber =
      res.data?.upsertWorkspaceNumber?.workspaceNumbers.find(
        (num) => num.name === varName
      );

    assert(workspaceNumber != null);

    controller.apply({
      type: 'insert_node',
      node: {
        id: nanoid(),
        type: ELEMENT_DATA_TAB_WORKSPACE_RESULT,
        workspaceResultId: workspaceNumber.id,
        children: [{ text: '' }],
      } satisfies DataTabWorkspaceResultElement,
      path: [DATA_TAB_INDEX, 0],
    });
  };

  return (
    <DataDrawerContext.Provider
      value={useMemo(
        () => ({ computer, controller, isEditing }),
        [computer, controller, isEditing]
      )}
    >
      <DataDrawerDragWrapper height={height}>
        <DataDrawerResizer height={height} onCommitNewHeigfht={setHeight} />
        <DataDrawerKeysWrapper>
          <DataDrawerWrapper>
            <div>
              <p css={p14Medium}>{title}</p>
              <DataDrawerFormulaHelperWrapper>
                Functions Helper
                <Toggle
                  active={sidebarComponent.type === 'formula-helper'}
                  onChange={(v) => {
                    if (v) {
                      pushSidebar({
                        type: 'formula-helper',
                        editor: undefined,
                        selection: undefined,
                      });
                    } else {
                      popSidebar();
                    }
                  }}
                  variant="small-toggle"
                />
              </DataDrawerFormulaHelperWrapper>
              <SegmentButtons
                border
                variant="default"
                padding="skinny"
                buttons={[
                  {
                    children: (
                      <DataDrawerCloseButton>
                        <Home />
                      </DataDrawerCloseButton>
                    ),
                    onClick: onSaveToWorkspace,
                  },
                  {
                    children: (
                      <DataDrawerCloseButton>
                        <Close />
                      </DataDrawerCloseButton>
                    ),
                    onClick: onClose,
                  },
                ]}
              />
            </div>
            {children}
          </DataDrawerWrapper>
          <HotKeys isEditing={isEditing} />
        </DataDrawerKeysWrapper>
      </DataDrawerDragWrapper>
    </DataDrawerContext.Provider>
  );
};

type EditVariableDataDrawerProps = {
  editingId: string;
};

export const UnmemoEditVariableDataDrawer: FC<EditVariableDataDrawerProps> = ({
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
        <FocusEnd />
      </Plate>
    </div>
  );
};

const FocusEnd = () => {
  const editor = useMyEditorRef();
  useEffect(() => {
    setTimeout(() => {
      focusEditorEdge(editor, { edge: 'end' });
    });
  }, [editor]);
  return null;
};

const CreateVariableError: FC<{
  error: ReturnType<typeof useCreatingDataDrawer>['error'];
}> = ({ error }) => {
  switch (error) {
    case 'var-exists':
      return <ErrorParagraph>This variable already exists.</ErrorParagraph>;
    case 'empty-name':
      return <ErrorParagraph>The variable must have a name.</ErrorParagraph>;
    default:
      return null;
  }
};

export const UnmemoCreateVariableDataDrawer: FC = () => {
  const { codeEditor, error, ref, onSubmit } = useCreatingDataDrawer();

  return (
    <DataDrawerCreatingCallback.Provider value={onSubmit}>
      <CreateVariableWrapper ref={ref}>
        <Plate<DataDrawerEditorValue>
          editor={codeEditor}
          initialValue={CREATING_VARIABLE_INITIAL_VALUE}
        >
          <PlateContent />
        </Plate>
        <footer>
          <CreateVariableError error={error} />
        </footer>
      </CreateVariableWrapper>
    </DataDrawerCreatingCallback.Provider>
  );
};

export const EditVariableDataDrawer = memo(UnmemoEditVariableDataDrawer);
export const CreateVariableDataDrawer = memo(UnmemoCreateVariableDataDrawer);

