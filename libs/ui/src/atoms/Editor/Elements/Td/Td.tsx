import { useEffect } from 'react';
import { css } from '@emotion/react';
import { PlatePluginComponent } from '@udecode/plate';
import { useSelected } from 'slate-react';

import { buildType, serializeType } from '@decipad/language';
import { noop } from '@decipad/utils';

const tdStyles = css({
  border: '1px solid #ECF0F6',
  borderCollapse: 'collapse',
  fontSize: '14px',
  padding: '12px 12px',
});

export const TdElement: PlatePluginComponent = ({
  attributes,
  nodeProps,
  children,
  element,
  onValidateNumber = noop,
}) => {
  const { kind } =
    element?.attributes?.cellType ?? serializeType(buildType.string());
  const selected = useSelected();

  useEffect(() => {
    if (kind === 'number' && selected === false) {
      onValidateNumber();
    }
  }, [kind, selected, onValidateNumber]);

  return (
    <td css={tdStyles} {...attributes} {...nodeProps}>
      {children}
    </td>
  );
};
