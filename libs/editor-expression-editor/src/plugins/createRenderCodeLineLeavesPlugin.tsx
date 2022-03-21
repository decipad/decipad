import { createPluginFactory, ELEMENT_CODE_LINE } from '@udecode/plate';

export const createRenderCodeLineLeavesPlugin = createPluginFactory({
  key: ELEMENT_CODE_LINE,
  isLeaf: true,
  type: ELEMENT_CODE_LINE,
  // decorate: () => {}
  component: () => {
    return <p>hey</p>;
  },
});
