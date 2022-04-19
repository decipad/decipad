import { ELEMENT_RESULT, PlateComponent } from '@decipad/editor-types';
import { atoms, organisms } from '@decipad/ui';
import { DraggableBlock } from '@decipad/editor-components';
import { useResult } from '@decipad/react-contexts';

export const Result: PlateComponent = ({ attributes, children, element }) => {
  if (!element || element.type !== ELEMENT_RESULT) {
    throw new Error('Result is meant to render result elements');
  }
  if ('data-slate-leaf' in attributes) {
    throw new Error('Result is not a leaf');
  }

  const result = useResult(element.refId);
  const lineResult = result?.results[0];

  if (!lineResult) {
    return null;
  }
  return (
    <div {...attributes}>
      <DraggableBlock blockKind="codeBlock" element={element}>
        <atoms.Result>
          <organisms.CodeResult
            type={lineResult.type}
            value={lineResult.value}
          />
        </atoms.Result>
      </DraggableBlock>
    </div>
  );
};
