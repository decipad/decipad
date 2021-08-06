import { TitleElement } from './Title.component';

export default {
  title: 'Atoms/Editor/Elements/Title',
  component: TitleElement,
};

interface ArgTypes {
  children: string;
}

export const Default = (args: ArgTypes) => (
  <TitleElement
    attributes={{ 'data-slate-leaf': true, 'data-slate-node': 'element' }}
    leaf={{ text: '' }}
    text={{ text: '' }}
    nodeProps={{ styles: { root: { css: null } } }}
  >
    {args.children}
  </TitleElement>
);

Default.storyName = 'Title';

Default.args = {
  children: 'Notebook Title',
};
