import { AnyElement } from '@decipad/editor-types';
import { Tooltip } from '../Tooltip/Tooltip';

function TextResult({
  value,
  element,
}: {
  value: string;
  variant: string;
  element: AnyElement;
}) {
  const charLimit = 15;

  const trigger = (
    <span>
      {element?.type === 'display' && value.length > charLimit
        ? value.slice(0, charLimit) + '…'
        : value}
    </span>
  );

  return <Tooltip trigger={trigger}>{value}</Tooltip>;
}

export default TextResult;
