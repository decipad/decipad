import { ComponentProps } from 'react';
import { Display, Divider } from '../../atoms';

export const EditorTitle = (
  props: ComponentProps<typeof Display>
): ReturnType<React.FC> => {
  return (
    <div css={{ paddingBottom: '16px' }}>
      <Display {...props} />
      <div contentEditable={false}>
        <Divider />
      </div>
    </div>
  );
};
