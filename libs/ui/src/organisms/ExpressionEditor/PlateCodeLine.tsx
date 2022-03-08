import { types } from '@decipad/editor-config';
import { ELEMENT_CODE_LINE } from '@decipad/editor-types';
import { CodeLine } from '..';

export const PlateCodeLine: types.PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  if (!element || element.type !== ELEMENT_CODE_LINE) {
    throw new Error('CodeLine is meant to render code line elements');
  }
  if ('data-slate-leaf' in attributes) {
    throw new Error('CodeLine is not a leaf');
  }

  console.log('renedring code line');

  return (
    <div {...attributes}>
      <CodeLine displayInline={true} displayConvertInfo={true}>
        {children}
      </CodeLine>
    </div>
  );
};
