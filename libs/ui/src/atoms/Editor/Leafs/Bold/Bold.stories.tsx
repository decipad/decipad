import { BoldLeaf } from './Bold.component';

export default {
  title: 'Atoms/Editor/Leafs/Bold',
  component: BoldLeaf,
};

export const Default = (args: { text: string }) => (
  <BoldLeaf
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
  </BoldLeaf>
);

Default.args = {
  text: 'Bold text',
};

Default.storyName = 'Bold';
