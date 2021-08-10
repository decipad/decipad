import { BoldLeaf } from './Bold.component';

export default {
  title: 'Atoms/Editor/Leafs/Bold',
  component: BoldLeaf,
};

export const Normal = (args: { text: string }) => (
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

Normal.args = {
  text: 'Bold text',
};

Normal.storyName = 'Bold';
