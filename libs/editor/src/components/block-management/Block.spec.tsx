import { findParentWithStyle } from '@decipad/dom-test-utils';
import { noop } from '@decipad/utils';
import { render } from '@testing-library/react';
import {
  SPEditor,
  PlateProps,
  createEditorPlugins,
  createParagraphPlugin,
  PlatePluginComponent,
  Plate,
} from '@udecode/plate';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { Block } from './Block';
import { Columns } from '../layout/Columns';
import { ELEMENT_PARAGRAPH, ELEMENT_COLUMNS } from '../../elements';
import { PlateComponent } from '../../types';

const Paragraph: PlateComponent = ({ element, children }) => (
  <Block blockKind="paragraph" element={element!}>
    <p>{children}</p>
  </Block>
);

let editor: SPEditor;
let plateProps: PlateProps;
let wrapper: React.FC;
beforeEach(() => {
  editor = createEditorPlugins();
  plateProps = {
    editor,
    editableProps: { scrollSelectionIntoView: noop },
    initialValue: [
      { type: ELEMENT_PARAGRAPH, id: '0', children: [{ text: 'text' }] },
      {
        type: ELEMENT_COLUMNS,
        id: '1',
        children: [
          { type: ELEMENT_PARAGRAPH, id: '3', children: [{ text: 'inner1' }] },
          { type: ELEMENT_PARAGRAPH, id: '4', children: [{ text: 'inner2' }] },
        ],
      },
    ],
    plugins: [createParagraphPlugin()],
    components: {
      [ELEMENT_COLUMNS]: Columns as PlatePluginComponent,
      [ELEMENT_PARAGRAPH]: Paragraph as PlatePluginComponent,
    },
  };
  wrapper = ({ children }) => (
    <DndProvider backend={HTML5Backend}>{children}</DndProvider>
  );
});

it('renders the block', async () => {
  const { getByText } = render(<Plate {...plateProps} />, { wrapper });
  expect(getByText('text').closest('p')).toBeVisible();
});

it('renders spacing on regular blocks', async () => {
  const { getByText } = render(<Plate {...plateProps} />, { wrapper });
  expect(
    findParentWithStyle(getByText('text'), 'paddingTop')?.paddingTop
  ).not.toBeNull();
  expect(
    findParentWithStyle(getByText('text'), 'paddingBottom')?.paddingBottom
  ).not.toBeNull();
});

it('does not render spacing on blocks inside layout elements, but instead on the layout element itself', async () => {
  const { getByText } = render(<Plate {...plateProps} />, { wrapper });
  const layoutElement1 = findParentWithStyle(
    getByText('inner1'),
    'paddingTop'
  )?.element;
  const layoutElement2 = findParentWithStyle(
    getByText('inner2'),
    'paddingTop'
  )?.element;
  expect(layoutElement1?.className).toBe(layoutElement2?.className);
});
