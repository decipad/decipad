import styled from '@emotion/styled';
import {
  Children,
  FC,
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useNotebookRouterId } from './hooks';
import { useNotebookState } from '@decipad/notebook-state';
import {
  CodeLineV2Element,
  DataTabChildrenElement,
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
  componentCssVars,
  cssVar,
  p13Bold,
  p13Medium,
  p14Bold,
} from '@decipad/ui';
import { parseExpression } from '@decipad/remote-computer';
import { useResolved } from '@decipad/react-utils';
import { EditorController } from '@decipad/notebook-tabs';
import { nanoid } from 'nanoid';
import { useSimpleValueInfo } from '@decipad/editor-components';
import { Close, Formula } from 'libs/ui/src/icons';

type OpenDataDrawerCommonProps = {
  computer: Computer;
  controller: EditorController;

  onClose: () => void;
};

type CreateVariableDataDrawerProps = OpenDataDrawerCommonProps & {
  mode: 'create';
};

type EditVariableDataDrawerProps = OpenDataDrawerCommonProps & {
  mode: 'edit';
  editingId: string;
};

type DataDrawerEditorValue = [CodeLineV2Element];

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
        <div
          css={{
            '::before': {
              content:
                getNodeString(element.children[0]).length === 0
                  ? '"Enter name..."'
                  : '""',
              position: 'absolute',
              color: cssVar('textDisabled'),
            },
          }}
        >
          {varName}
        </div>
        <div contentEditable={false}>
          {isSimpleValue ? (
            <StructuredInputUnits
              unit={simpleValue?.unit ?? expression}
              onChangeUnit={simpleValue ? onChangeUnit : () => {}}
              readOnly={false}
              variant="colourful"
            />
          ) : (
            <span
              css={[
                p13Medium,
                {
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '2px',
                  color: componentCssVars('DataDrawerUnitColour'),
                  svg: { width: '16px', height: '16px' },
                  span: { display: 'inline-flex', alignItems: 'center' },
                },
              ]}
            >
              <Formula /> <span>Formula</span>
            </span>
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
): PlateEditor<DataDrawerEditorValue> => {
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

  const editor = createPlateEditor<
    DataDrawerEditorValue,
    PlateEditor<DataDrawerEditorValue>
  >({
    plugins,
  });

  return editor;
};

const EditVariableDataDrawer: FC<EditVariableDataDrawerProps> = ({
  computer,
  controller,
  editingId,
  onClose,
}) => {
  const [codeEditor] = useState(() => createDataDrawerEditor(computer));

  const blockIndex = controller.children[1].children.findIndex(
    (c) => c.id === editingId
  );
  if (blockIndex === -1) {
    throw new Error('Do not know where this block is.');
  }

  const block = controller.children[1].children[blockIndex];

  useEffect(() => {
    const { apply } = codeEditor;

    codeEditor.apply = function proxyToController(op) {
      apply(op);

      if (op.type === 'set_selection') {
        return;
      }

      controller.apply({
        ...op,
        path: [1, blockIndex, ...op.path.slice(1)],
      });
    };

    return () => {
      codeEditor.apply = apply;
    };
  }, [blockIndex, codeEditor, controller]);

  const [varName, code] = block.children;

  return (
    <DataDrawerContext.Provider value={{ computer }}>
      <DataDrawerWrapper>
        <div>
          <p css={p14Bold}>Edit Variable</p>
          <div>
            <Close onClick={onClose} />
          </div>
        </div>
        <Plate<DataDrawerEditorValue>
          editor={codeEditor}
          initialValue={[
            {
              // could probably change it to be the same as the structured input?
              // Maybe not, because that might evolve on its own...
              type: ELEMENT_CODE_LINE_V2,
              id: nanoid(),
              children: [varName, code],
            },
          ]}
        >
          <PlateContent />
        </Plate>
      </DataDrawerWrapper>
    </DataDrawerContext.Provider>
  );
};

const CreateVariableDataDrawer: FC<CreateVariableDataDrawerProps> = ({
  computer,
  controller,
  onClose,
}) => {
  const [codeEditor] = useState(() => createDataDrawerEditor(computer));
  const [error, setError] = useState<'var-exists' | undefined>(undefined);

  const onSubmit = () => {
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

  return (
    <DataDrawerContext.Provider value={{ computer }}>
      <DataDrawerWrapper>
        <div>
          <p css={p14Bold}>Add Variable</p>
          <div>
            <Close onClick={onClose} />
          </div>
        </div>
        <Plate<DataDrawerEditorValue>
          editor={codeEditor}
          onSelectionChange={() => {
            if (error == null) {
              return;
            }

            setError(undefined);
          }}
          initialValue={[
            {
              type: ELEMENT_CODE_LINE_V2,
              id: nanoid(),
              children: [
                {
                  type: 'structured_varname',
                  id: nanoid(),
                  children: [
                    {
                      text: '',
                    },
                  ],
                },
                {
                  type: 'code_line_v2_code',
                  id: nanoid(),
                  children: [
                    {
                      text: '',
                    },
                  ],
                },
              ],
            },
          ]}
        >
          <PlateContent />
        </Plate>

        <footer>
          {error && <p css={p13Bold}>This variable already exists.</p>}
          <div>
            <Button type="primary" onClick={onSubmit}>
              Create Variable
            </Button>
          </div>
        </footer>
      </DataDrawerWrapper>
    </DataDrawerContext.Provider>
  );
};

export const DataDrawer: FC = () => {
  const notebookId = useNotebookRouterId();
  const [
    isAddingOrEditingVariable,
    editingId,
    closeDataDrawer,
    computer,
    editor,
  ] = useNotebookState(
    notebookId,
    (state) =>
      [
        state.isAddingOrEditingVariable,
        state.editingVariableId,
        state.closeDataDrawer,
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

  switch (isAddingOrEditingVariable) {
    case 'create':
      return (
        <CreateVariableDataDrawer
          computer={computer}
          controller={editor}
          mode={isAddingOrEditingVariable}
          onClose={closeDataDrawer}
        />
      );
    case 'edit':
      return (
        <EditVariableDataDrawer
          computer={computer}
          controller={editor}
          mode={isAddingOrEditingVariable}
          editingId={editingId!}
          onClose={closeDataDrawer}
        />
      );
  }
};

const DataDrawerWrapper = styled.div({
  display: 'flex',
  flexDirection: 'column',
  gap: '16px',
  height: '200px',

  '> div:first-of-type': {
    width: '100%',

    display: 'flex',
    alignItems: 'center',

    '> div:first-of-type': {
      width: '24px',
      height: '24px',
      borderRadius: '8px',
      padding: '4px',
      marginLeft: 'auto',

      border: `1px solid ${cssVar('borderDefault')}`,
      backgroundColor: cssVar('backgroundAccent'),

      svg: {
        cursor: 'pointer',
        width: '100%',
        height: '100%',
      },
    },
  },

  '> footer:last-of-type': {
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

    flexBasis: '300px',

    display: 'flex',

    '> div:first-of-type': {
      border: `1px solid ${cssVar('borderDefault')}`,
      width: '100%',
      borderRadius: '8px',

      padding: '0px 8px',

      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',

      whiteSpace: 'pre',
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
