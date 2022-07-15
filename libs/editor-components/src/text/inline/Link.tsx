import { ELEMENT_LINK, PlateComponent } from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { atoms } from '@decipad/ui';

export const Link: PlateComponent = ({ attributes, children, element }) => {
  assertElementType(element, ELEMENT_LINK);

  return (
    <atoms.Link {...attributes} href={element.url}>
      {children}
    </atoms.Link>
  );
};
