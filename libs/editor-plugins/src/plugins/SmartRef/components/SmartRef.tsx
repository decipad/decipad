import { ELEMENT_SMART_REF, PlateComponent } from '@decipad/editor-types';
import { assertElementType, useNodeText } from '@decipad/editor-utils';
import { useComputer } from '@decipad/react-contexts';
import { SmartRef as UISmartRef } from '@decipad/ui';
import { css } from '@emotion/react';

export const SmartRef: PlateComponent = ({ attributes, children, element }) => {
  assertElementType(element, ELEMENT_SMART_REF);
  const computer = useComputer();
  const text = useNodeText(element);
  const symbolName = computer.getDefinedSymbolInBlock$.use(text ?? '');

  return (
    <span {...attributes}>
      <UISmartRef symbolName={symbolName} />
      <span contentEditable={false} css={css({ display: 'none' })}>
        {children}
      </span>
    </span>
  );
};
