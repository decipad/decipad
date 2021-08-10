import { StrikethroughLeaf } from './Strikethrough.component';

export default {
  title: 'Atoms/Editor/Leafs/Strikethrough',
  component: StrikethroughLeaf,
};

export const Normal = (args: { text: string }) => (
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

Normal.args = {
  text: 'This text is crossed out',
};

Normal.storyName = 'Strikethrough';
