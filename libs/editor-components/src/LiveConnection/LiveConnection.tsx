import { ELEMENT_LIVE_CONNECTION, PlateComponent } from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { atoms, organisms } from '@decipad/ui';
import { useLiveConnection } from '@decipad/live-connect';
import { DraggableBlock } from '../block-management';

export const LiveConnection: PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  assertElementType(element, ELEMENT_LIVE_CONNECTION);

  const { error, result } = useLiveConnection(element.url);
  if (error) {
    console.error(error);
  }

  return (
    <div {...attributes} contentEditable={false}>
      <DraggableBlock blockKind="paragraph" element={element}>
        Live Connection <br />
        Live Connection <br />
        Live Connection <br />
        {result && (
          <organisms.CodeResult
            type={result.type}
            value={result.value}
          ></organisms.CodeResult>
        )}
        {error && <atoms.CodeError message={error.message} url="/docs" />}
        {!error && !result && <atoms.Spinner />}
        {children}
      </DraggableBlock>
    </div>
  );
};
