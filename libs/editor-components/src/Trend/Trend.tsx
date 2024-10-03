import {
  AvailableSwatchColor,
  ELEMENT_TREND,
  PlateComponent,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { Trend as UITrend } from '@decipad/ui';
import { DraggableBlock } from '../block-management';

export const Trend: PlateComponent = ({ attributes, element, children }) => {
  assertElementType(element, ELEMENT_TREND);

  return (
    <div {...attributes} contentEditable={false} id={element.id}>
      <DraggableBlock blockKind="interactive" element={element}>
        <UITrend color={element.color as AvailableSwatchColor | undefined}>
          {children}
        </UITrend>
      </DraggableBlock>
    </div>
  );
};
