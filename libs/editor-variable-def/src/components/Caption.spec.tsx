import { ELEMENT_CAPTION } from '@decipad/editor-types';
import { noop } from '@decipad/utils';
import { render } from '@testing-library/react';
import {
  createPlateEditor,
  createPlugins,
  Plate,
  PlateEditor,
  PlatePlugin,
  PlateProps,
} from '@udecode/plate';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { Caption } from './Caption';

let plateProps: PlateProps;
let editor: PlateEditor;
let wrapper: React.FC;
beforeEach(() => {
  const inputPlugin: PlatePlugin = {
    key: ELEMENT_CAPTION,
    isElement: true,
    component: Caption,
  };
  const plugins = createPlugins([inputPlugin]);
  plateProps = {
    plugins,
    editableProps: { scrollSelectionIntoView: noop },
    initialValue: [
      {
        type: ELEMENT_CAPTION,
        children: [{ text: 'var' }],
      },
    ],
  };
  editor = createPlateEditor(plateProps);

  wrapper = ({ children }) => (
    <DndProvider backend={HTML5Backend}>{children}</DndProvider>
  );
});

it('renders the element properties', () => {
  const { getByText } = render(<Plate {...plateProps} editor={editor} />, {
    wrapper,
  });

  expect(getByText('var')).toBeVisible();
});
