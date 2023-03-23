import {
  ELEMENT_LIVE_CONNECTION_PATH,
  PlateComponent,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { LiveConnectionPath as LiveConnectionPathUI } from '@decipad/ui';

export const LiveConnectionPath: PlateComponent = ({
  element,
  attributes,
  children,
}) => {
  assertElementType(element, ELEMENT_LIVE_CONNECTION_PATH);
  return (
    <span {...attributes}>
      <LiveConnectionPathUI>{children}</LiveConnectionPathUI>
    </span>
  );
};
