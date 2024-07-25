import styled from '@emotion/styled';
import { FC, useState } from 'react';
import { useNotebookRouterId } from './hooks';
import { useNotebookState } from '@decipad/notebook-state';
import { DataTabValue, ELEMENT_CODE_LINE_V2_CODE } from '@decipad/editor-types';
import {
  Plate,
  PlateContent,
  PlateEditor,
  PlatePlugin,
  createPlateEditor,
} from '@udecode/plate-common';
import { Computer } from '@decipad/computer-interfaces';
import { decorateCode } from '@decipad/editor-utils';
import {
  createAutoCompleteMenuPlugin,
  createSmartRefPlugin,
} from '@decipad/editor-plugins';

type OpenDataDrawerProps = {
  computer: Computer;
};
const createDataDrawerInputPlugin = (computer: Computer): PlatePlugin => ({
  key: 'cell-editor-input',
  decorate: decorateCode(computer, ELEMENT_CODE_LINE_V2_CODE),
});

const OpenDataDrawer: FC<OpenDataDrawerProps> = ({ computer }) => {
  const [codeEditor] = useState(() => {
    const plugins = [createDataDrawerInputPlugin(computer)];

    plugins.push(
      createAutoCompleteMenuPlugin({
        options: {
          mode: 'tableCell',
        },
      })
    );

    plugins.push(createSmartRefPlugin());

    return createPlateEditor<DataTabValue, PlateEditor<DataTabValue>>({
      plugins,
    });
  });

  return (
    <DataDrawerWrapper>
      <Plate<DataTabValue>
        editor={codeEditor}
        initialValue={[
          {
            type: 'data-tab-children',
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

      <button>Submit</button>
    </DataDrawerWrapper>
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
