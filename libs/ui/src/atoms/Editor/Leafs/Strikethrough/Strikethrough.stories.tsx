import { StrikethroughLeaf } from './Strikethrough.component';

export default {
  title: 'Atoms/Editor/Leafs/Strikethrough',
  component: StrikethroughLeaf,
};

export const Default = (args: { text: string }) => (
  <StrikethroughLeaf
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
  </StrikethroughLeaf>
);

Default.args = {
  text: 'This text is crossed out',
};

Default.storyName = 'Strikethrough';
