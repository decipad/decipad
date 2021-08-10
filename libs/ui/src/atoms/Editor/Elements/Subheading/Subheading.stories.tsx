import { SubheadingElement } from './Subheading.component';

export default {
  title: 'Atoms/Editor/Elements/Subheading',
  component: SubheadingElement,
};

interface ArgsType {
  children: string;
}

export const Normal = (args: ArgsType) => (
  <SubheadingElement
    attributes={{ 'data-slate-leaf': true, 'data-slate-node': 'element' }}
    leaf={{ text: '' }}
    text={{ text: '' }}
    nodeProps={{ styles: { root: { css: null } } }}
  >
    {args.children}
  </SubheadingElement>
);

Normal.storyName = 'Subheading';

Normal.args = {
  children: 'Subheading Element',
};
