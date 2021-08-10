import { BlockquoteElement } from './Blockquote.component';

export default {
  title: 'Atoms/Editor/Elements/Blockquote',
  component: BlockquoteElement,
};

interface ArgsType {
  children: string;
}

export const Normal = (args: ArgsType) => (
  <BlockquoteElement
    attributes={{ 'data-slate-leaf': true, 'data-slate-node': 'element' }}
    leaf={{ text: '' }}
    text={{ text: '' }}
    nodeProps={{ styles: { root: { css: null } } }}
  >
    {args.children}
  </BlockquoteElement>
);

Normal.storyName = 'Blockquote';

Normal.args = {
  children: 'Blockquote Element',
};
