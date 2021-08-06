import { UnderlineLeaf } from './Underline.component';

export default {
  title: 'Atoms/Editor/Leafs/Underline',
  component: UnderlineLeaf,
};

export const Default = (args: { text: string }) => (
  <UnderlineLeaf
    leaf={{ attributes: {}, text: '' }}
    element={{ children: [{ text: '' }] }}
    text={{ text: '' }}
    attributes={{
      'data-slate-node': 'element',
      ref: null,
      'data-slate-leaf': true,
    }}
  >
    {args.text}
  </UnderlineLeaf>
);

Default.args = {
  text: 'Underlined text',
};

Default.storyName = 'Underline';
