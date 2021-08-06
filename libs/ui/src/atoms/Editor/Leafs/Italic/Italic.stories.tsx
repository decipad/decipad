import { ItalicLeaf } from './Italic.component';

export default {
  title: 'Atoms/Editor/Leafs/Italic',
  component: ItalicLeaf,
};

export const Default = (args: { text: string }) => (
  <ItalicLeaf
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
  </ItalicLeaf>
);

Default.args = {
  text: 'Italic text',
};

Default.storyName = 'Italic';
