import { ELEMENT_SMART_REF, PlateComponent } from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { useComputer } from '@decipad/react-contexts';
import { SmartRef as UISmartRef } from '@decipad/ui';
import { css } from '@emotion/react';

export const SmartRef: PlateComponent = ({ attributes, children, element }) => {
  assertElementType(element, ELEMENT_SMART_REF);
  const computer = useComputer();
  const symbolName = computer.getDefinedSymbolInBlock$.use(element.blockId);
  const errorMessage =
    (symbolName == null && 'This variable is not defined') || undefined;

  return (
    <span {...attributes} contentEditable={false}>
      <UISmartRef symbolName={symbolName} errorMessage={errorMessage} />
      <span css={css({ display: 'none' })}>{children}</span>
    </span>
  );
};
