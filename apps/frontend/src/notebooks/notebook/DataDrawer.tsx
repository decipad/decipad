import styled from '@emotion/styled';
import {
  Children,
  FC,
  createContext,
  useContext,
  useMemo,
  useState,
} from 'react';
import { useNotebookRouterId } from './hooks';
import { useNotebookState } from '@decipad/notebook-state';
import {
  DataTabChildrenElement,
  DataTabValue,
  ELEMENT_CODE_LINE_V2,
  ELEMENT_CODE_LINE_V2_CODE,
  ELEMENT_DATA_TAB_CHILDREN,
  PlateComponent,
} from '@decipad/editor-types';
import {
  Plate,
  PlateContent,
  PlateEditor,
  PlatePlugin,
  createPlateEditor,
  getNodeString,
} from '@udecode/plate-common';
import { Computer } from '@decipad/computer-interfaces';
import {
  assertElementType,
  decorateCode,
  getCodeLineSource,
} from '@decipad/editor-utils';
import {
  createAutoCompleteMenuPlugin,
  createSmartRefPlugin,
  createCodeLineV2Normalizers,
} from '@decipad/editor-plugins';
import {
  Button,
  CodeResult,
  StructuredInputUnits,
  cssVar,
  p13Bold,
  p14Bold,
} from '@decipad/ui';
import { parseExpression } from '@decipad/remote-computer';
import { useResolved } from '@decipad/react-utils';
import { EditorController } from '@decipad/notebook-tabs';
import { nanoid } from 'nanoid';
import { useSimpleValueInfo } from '@decipad/editor-components';

type OpenDataDrawerProps = {
  computer: Computer;
  controller: EditorController;
  mode: 'edit' | 'create';

  // Change this to be less weird.
  // Technically this allows for mode = 'edit' and editingId=  undefined,
  // which is wrong.
  editingId: string | undefined;
};

const DataDrawerContext = createContext<{ computer: Computer }>({
  computer: {} as any,
});

const useDataDrawerContext = () => useContext(DataDrawerContext);

const CodeLineV2: PlateComponent = ({ children, element }) => {
  assertElementType(element, ELEMENT_CODE_LINE_V2);

  const { computer } = useDataDrawerContext();
  const [varName, code] = Children.toArray(children);

  const codeLineSource = getCodeLineSource(element.children[1]);
  const isEmpty = codeLineSource.trim().length === 0;

  const { simpleValue, onChangeUnit } = useSimpleValueInfo(
    computer,
    element,
    codeLineSource
  );
  const isSimpleValue = Boolean(simpleValue);

  const expression = useMemo(() => {
    const parsedExpression = parseExpression(codeLineSource);
    if (parsedExpression.solution == null) {
      return undefined;
    }

    return parsedExpression.solution;
  }, [codeLineSource]);

  const result = useResolved(
    useMemo(() => {
      if (expression == null) {
        return undefined;
      }

      return computer.expressionResult(expression);
    }, [computer, expression])
  );

  return (
    <DataDrawerEditor spellCheck={false}>
      <div>
        <div>{varName}</div>
        <div contentEditable={false}>
          {isSimpleValue ? (
            <StructuredInputUnits
              unit={simpleValue?.unit ?? expression}
              onChangeUnit={simpleValue ? onChangeUnit : () => {}}
              readOnly={false}
            />
          ) : (
            <span>Formula</span>
          )}
        </div>
      </div>
      <div>
        <div>{code}</div>
        {result && !isEmpty && (
          <aside contentEditable={false}>
            <CodeResult {...result} />
          </aside>
        )}
      </div>
    </DataDrawerEditor>
  );
};

const createDataDrawerInputPlugin = (computer: Computer): PlatePlugin => ({
  key: 'cell-editor-input',
  decorate: decorateCode(computer, ELEMENT_CODE_LINE_V2_CODE),
});

const createCodeLineRootPlugin = (): PlatePlugin => ({
  key: ELEMENT_CODE_LINE_V2,
  isElement: true,
  component: CodeLineV2,
});

const createDataDrawerEditor = (
  computer: Computer
): PlateEditor<DataTabValue> => {
  const plugins = [createDataDrawerInputPlugin(computer)];

  plugins.push(
    createAutoCompleteMenuPlugin({
      options: {
        mode: 'tableCell',
      },
    })
  );

  plugins.push(createSmartRefPlugin());
  plugins.push(createCodeLineV2Normalizers(computer) as PlatePlugin);

  plugins.push(createCodeLineRootPlugin());

  const editor = createPlateEditor<DataTabValue, PlateEditor<DataTabValue>>({
    plugins,
  });

  return editor;
};

const OpenDataDrawer: FC<OpenDataDrawerProps> = ({
  computer,
  controller,
  mode,
  editingId,
}) => {
  const [codeEditor] = useState(() => createDataDrawerEditor(computer));
  const [error, setError] = useState<'var-exists' | undefined>(undefined);

  const block =
    editingId != null
      ? controller.children[1].children.find((c) => c.id === editingId)
      : undefined;

  const onCreateVariable = () => {
    const exists = computer.variableExists(
      getNodeString(codeEditor.children[0].children[0]).trim()
    );
    if (exists) {
      setError('var-exists');
      return;
    }

    controller.apply({
      type: 'insert_node',
      path: [1, controller.children[1].children.length],
      node: {
        id: nanoid(),
        type: ELEMENT_DATA_TAB_CHILDREN,
        children: codeEditor.children[0].children,
      } satisfies DataTabChildrenElement,
    });
  };

  const onEditVariable = () => {
    if (editingId == null) {
      throw new Error('cannot be null here, but will be fixed anyways.');
    }

    const dataChildIndex = controller.children[1].children.findIndex(
      (c) => c.id === editingId
    );

    if (dataChildIndex === -1) {
      throw new Error('sorry boss, could not find it.');
    }

    const dataChild = controller.children[1].children[dataChildIndex];
    const code = dataChild.children[1];

    controller.withoutNormalizing(() => {
      for (let i = code.children.length - 1; i >= 0; i--) {
        controller.apply({
          type: 'remove_node',
          path: [1, dataChildIndex, 1, i],
          node: code.children[i],
        });
      }

      const editedCode = codeEditor.children[0].children[1];

      for (let i = 0; i < editedCode.children.length; i++) {
        controller.apply({
          type: 'insert_node',
          path: [1, dataChildIndex, 1, i],
          node: editedCode.children[i],
        });
      }
    });
  };

  const onSubmit = () => {
    if (codeEditor.children.length !== 1) {
      throw new Error('went wrong somewhere');
    }

    switch (mode) {
      case 'create':
        onCreateVariable();
        return;
      case 'edit':
        onEditVariable();
    }
  };

  return (
    <DataDrawerContext.Provider value={{ computer }}>
      <DataDrawerWrapper>
        <p css={p14Bold}>Add Variable</p>
        <Plate<DataTabValue>
          editor={codeEditor}
          onSelectionChange={() => {
            if (error == null) {
              return;
            }

            setError(undefined);
          }}
          initialValue={[
            {
              // could probably change it to be the same as the structured input?
              // Maybe not, because that might evolve on its own...
              type: ELEMENT_CODE_LINE_V2,
              id: 'bruh',
              children: [
                {
                  type: 'structured_varname',
                  id: 'dnsa',
                  children: [
                    {
                      text:
                        mode === 'create'
                          ? 'Variable'
                          : getNodeString(block!.children[0]),
                    },
                  ],
                },
                {
                  type: 'code_line_v2_code',
                  id: 'dnsa',
                  children: [
                    {
                      text:
                        mode === 'create'
                          ? ''
                          : getNodeString(block!.children[1]),
                    },
                  ],
                },
              ],
            },
          ]}
        >
          <PlateContent />
        </Plate>

        <div>
          {error && <p css={p13Bold}>This variable already exists.</p>}
          <div>
            <Button type="primary" onClick={onSubmit}>
              {mode === 'create' ? 'Create Variable' : 'Edit Variable'}
            </Button>
          </div>
        </div>
      </DataDrawerWrapper>
    </DataDrawerContext.Provider>
  );
};

export const DataDrawer: FC = () => {
  const notebookId = useNotebookRouterId();
  const [isAddingOrEditingVariable, editingId, computer, editor] =
    useNotebookState(
      notebookId,
      (state) =>
        [
          state.isAddingOrEditingVariable,
          state.editingVariableId,
          state.computer,
          state.editor,
        ] as const
    );

  if (
    isAddingOrEditingVariable == null ||
    computer == null ||
    editor == null ||
    !(editor instanceof EditorController)
  ) {
    return null;
  }

  return (
    <OpenDataDrawer
      computer={computer}
      controller={editor}
      mode={isAddingOrEditingVariable}
      editingId={editingId}
    />
  );
};

const DataDrawerWrapper = styled.div({
  display: 'flex',
  flexDirection: 'column',
  gap: '16px',
  height: '200px',

  '> div:last-of-type': {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    marginTop: 'auto',
  },
});

const DataDrawerEditor = styled.div({
  display: 'flex',
  justifyContent: 'center',
  gap: '8px',
  width: '100%',
  height: '32px',

  color: cssVar('textTitle'),

  '> div': {
    width: '100%',
  },

  '> div:first-of-type': {
    borderRadius: '8px',
    border: `1px solid ${cssVar('borderDefault')}`,

    flexGrow: 0,
    flexBasis: '240px',

    display: 'flex',

    '> div:first-of-type': {
      border: `1px solid ${cssVar('borderDefault')}`,
      width: '100%',
      borderRadius: '8px',

      padding: '0px 8px',

      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',

      whiteSpace: 'nowrap',
    },

    '> div:last-of-type': {
      width: '100%',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',

      padding: '0px 8px',
    },
  },

  '> div:last-of-type': {
    borderRadius: '8px',
    border: `1px solid ${cssVar('borderDefault')}`,
    padding: '8px 12px',
    display: 'flex',

    '::before': {
      content: '"="',
      marginRight: '8px',
    },

    '> aside': {
      marginLeft: 'auto',
    },
  },
});
