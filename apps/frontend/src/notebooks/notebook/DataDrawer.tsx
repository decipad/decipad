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
  DataTabValue,
  ELEMENT_CODE_LINE_V2,
  ELEMENT_CODE_LINE_V2_CODE,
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
import { CodeResult, cssVar } from '@decipad/ui';
import { parseExpression } from '@decipad/remote-computer';
import { useResolved } from '@decipad/react-utils';

type OpenDataDrawerProps = {
  computer: Computer;
};

const DataDrawerContext = createContext<{ computer: Computer }>({
  computer: {} as any,
});

const useDataDrawerContext = () => useContext(DataDrawerContext);

const CodeLineV2: PlateComponent = ({ children, element }) => {
  assertElementType(element, ELEMENT_CODE_LINE_V2);

  const { computer } = useDataDrawerContext();
  const [varName, code] = Children.toArray(children);

  const result = useResolved(
    useMemo(() => {
      const expression = parseExpression(
        getCodeLineSource(element.children[1])
      );
      if (expression.solution == null) {
        return undefined;
      }

      return computer.expressionResult(expression.solution);
    }, [computer, element.children])
  );

  return (
    <div
      css={{
        display: 'flex',
        gap: '16px',
        '> div': {
          border: `1px solid ${cssVar('borderDefault')}`,
          padding: '4px 8px',
        },
      }}
    >
      <div>{varName}</div>
      <div>{code}</div>
      {result && <CodeResult {...result} />}
    </div>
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

const OpenDataDrawer: FC<OpenDataDrawerProps> = ({ computer }) => {
  const [codeEditor] = useState(() => createDataDrawerEditor(computer));

  const onSubmit = () => {
    console.log(codeEditor.children);

    if (codeEditor.children.length !== 1) {
      throw new Error('went wrong somewhere');
    }

    const [varName, code] = codeEditor.children[0].children;
  };

  return (
    <DataDrawerContext.Provider value={{ computer }}>
      <DataDrawerWrapper>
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
                  children: [{ text: 'varname' }],
                },
                {
                  type: 'code_line_v2_code',
                  id: 'dnsa',
                  children: [{ text: '...' }],
                },
              ],
            },
          ]}
        >
          <PlateContent />
        </Plate>

        <button onClick={onSubmit}>Submit</button>
      </DataDrawerWrapper>
    </DataDrawerContext.Provider>
  );
};

export const DataDrawer: FC = () => {
  const notebookId = useNotebookRouterId();
  const [isAddingNewVariable, _setIsAddingNewVariable, computer] =
    useNotebookState(
      notebookId,
      (state) =>
        [
          state.isAddingNewVariable,
          state.setIsAddingNewVariable,
          state.computer,
        ] as const
    );

  if (!isAddingNewVariable || computer == null) {
    return null;
  }

  return <OpenDataDrawer computer={computer} />;
};

const DataDrawerWrapper = styled.div({
  display: 'flex',
  height: '200px',
});
