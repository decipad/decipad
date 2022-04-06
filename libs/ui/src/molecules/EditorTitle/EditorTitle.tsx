import { ComponentProps } from 'react';
import { Display, Divider } from '../../atoms';
import { editorLayout } from '../../styles';

export const EditorTitle = (
  props: ComponentProps<typeof Display>
): ReturnType<React.FC> => {
  return (
    <div
      css={{
        paddingBottom: '16px',
        display: 'grid',
        gridTemplateColumns: `${editorLayout.slimBlockWidth}px`,
        justifyContent: 'center',
      }}
    >
      <div>
        <Display {...props} />
      </div>
      <div contentEditable={false}>
        <Divider />
      </div>
    </div>
  );
};
