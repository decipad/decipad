import { InlineNumberDecoration, PlateComponent, useTPlateEditorRef } from '@decipad/editor-types';
import { getDefined } from '@decipad/utils';
import { BaseEditor, Transforms } from 'slate';

type InlineNumberComponent = PlateComponent<{
  leaf: {
    decorate_inline_number: InlineNumberDecoration;
  };
}>;

export const InlineNumber: InlineNumberComponent = ({
  children,
  leaf
}) => {
  const { anchor, focus } = leaf.decorate_inline_number

  const editor = useTPlateEditorRef()

  const click = (() => {
    Transforms.insertText(getDefined( editor) as BaseEditor, '1234 USD', {
      at: {
        anchor,
        focus,
      }
    })
  })

  return (
    <span css={{ background: 'hotpink', borderRadius: 4, display: 'inline-block', paddingLeft: 3, paddingRight: 3 }} onClick={click}>
      {children}
    </span>
  );
};
