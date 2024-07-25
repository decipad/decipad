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
import { Button, CodeResult, cssVar, p13Medium } from '@decipad/ui';
import { parseExpression } from '@decipad/remote-computer';
import { useResolved } from '@decipad/react-utils';
import { EditorController } from '@decipad/notebook-tabs';
import { nanoid } from 'nanoid';

type OpenDataDrawerProps = {
  computer: Computer;
  controller: EditorController;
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

  const result = useResolved(
    useMemo(() => {
      const expression = parseExpression(codeLineSource);
      if (expression.solution == null) {
        return undefined;
      }

      return computer.expressionResult(expression.solution);
    }, [codeLineSource, computer])
  );

  return (
    <DataDrawerEditor>
      <div>{varName}</div>
      <div>{code}</div>
      {result && !isEmpty && (
        <aside>
          <CodeResult {...result} />
        </aside>
      )}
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

const OpenDataDrawer: FC<OpenDataDrawerProps> = ({ computer, controller }) => {
  const [codeEditor] = useState(() => createDataDrawerEditor(computer));

  const onSubmit = () => {
    if (codeEditor.children.length !== 1) {
      throw new Error('went wrong somewhere');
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
        <p css={p13Medium}>Add Variable</p>
        <Plate<DataTabValue>
          editor={codeEditor}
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
                  children: [{ text: 'Variable' }],
                },
                {
                  type: 'code_line_v2_code',
                  id: 'dnsa',
                  children: [{ text: '' }],
                },
              ],
            },
          ]}
        >
          <PlateContent />
        </Plate>

        <div>
          <Button type="primary" onClick={onSubmit}>
            Submit
          </Button>
        </div>
      </DataDrawerWrapper>
    </DataDrawerContext.Provider>
  );
};

export const DataDrawer: FC = () => {
  const notebookId = useNotebookRouterId();
  const [isAddingNewVariable, _setIsAddingNewVariable, computer, editor] =
    useNotebookState(
      notebookId,
      (state) =>
        [
          state.isAddingNewVariable,
          state.setIsAddingNewVariable,
          state.computer,
          state.editor,
        ] as const
    );

  if (
    !isAddingNewVariable ||
    computer == null ||
    editor == null ||
    !(editor instanceof EditorController)
  ) {
    return null;
  }

  return <OpenDataDrawer computer={computer} controller={editor} />;
};

const DataDrawerWrapper = styled.div({
  display: 'flex',
  flexDirection: 'column',
  gap: '16px',
  height: '200px',

  '> div:last-of-type': {
    marginTop: 'auto',
  },
});

const DataDrawerEditor = styled.div({
  display: 'flex',
  justifyContent: 'center',
  gap: '16px',
  width: '100%',
  height: '32px',

  '> div': {
    width: '100%',
  },

  '> div:first-of-type': {
    borderRadius: '8px',
    border: `1px solid ${cssVar('borderDefault')}`,

    flexGrow: 0,
    flexBasis: '240px',
    padding: '8px 12px',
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
  },
});
