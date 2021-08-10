import { SubtitleElement } from './Subtitle.component';

export default {
  title: 'Atoms/Editor/Elements/Subtitle',
  component: SubtitleElement,
};

interface ArgsType {
  children: string;
}

export const Normal = (args: ArgsType) => (
  <SubtitleElement
    attributes={{ 'data-slate-leaf': true, 'data-slate-node': 'element' }}
    leaf={{ text: '' }}
    text={{ text: '' }}
    nodeProps={{ styles: { root: { css: null } } }}
  >
    {args.children}
  </SubtitleElement>
);

Normal.storyName = 'Subtitle';

Normal.args = {
  children: 'Subtitle Element',
};
