import { useCallback } from 'react';
import { Slider as UISlider } from '@decipad/ui';
import {
  ELEMENT_SLIDER,
  PlateComponent,
  useTPlateEditorRef,
} from '@decipad/editor-types';
import {
  useElementMutatorCallback,
  useElementRef,
} from '@decipad/editor-utils';
import { ReactEditor } from 'slate-react';
import { setSelection } from '@udecode/plate';

export const Slider: PlateComponent = ({ attributes, element, children }) => {
  if (element?.type !== ELEMENT_SLIDER) {
    throw new Error(`Slider is meant to render slider elements`);
  }

  const editor = useTPlateEditorRef();
  const elementRef = useElementRef(element);

  const selectElement = useCallback(() => {
    const point = {
      path: ReactEditor.findPath(editor as ReactEditor, elementRef.current),
      offset: 0,
    };
    setSelection(editor, {
      anchor: point,
      focus: point,
    });
  }, [editor, elementRef]);

  const onValueChange = useElementMutatorCallback(
    editor,
    elementRef,
    'value',
    selectElement
  );

  return (
    <div {...attributes} contentEditable={false}>
      {children}
      <UISlider {...element} onChange={onValueChange} onFocus={selectElement} />
    </div>
  );
};
