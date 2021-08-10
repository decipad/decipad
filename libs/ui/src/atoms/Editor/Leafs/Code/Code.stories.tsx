import { CodeLeaf } from './Code.component';

export default {
  title: 'Atoms/Editor/Leafs/Code',
  component: CodeLeaf,
};

export const Normal = (args: { text: string }) => (
  <CodeLeaf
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
  </CodeLeaf>
);

Normal.args = {
  text: '10 apples',
};

Normal.storyName = 'Code';
