import { ELEMENT_DISPLAY, PlateComponent } from '@decipad/editor-types';
import { useResult } from '@decipad/react-contexts';
import { CodeResult } from 'libs/ui/src/organisms';

export const Display: PlateComponent = ({ attributes, element, children }) => {
  if (element?.type !== ELEMENT_DISPLAY) {
    throw new Error(`Expression is meant to render expression elements`);
  }

  const res = useResult(element.blockId);
  const lineResult = res?.results[0];

  return (
    <div {...attributes} contentEditable={false}>
      <div
        style={{
          fontSize: 64,
          padding: '12px 4px 12px 4px',
          cursor: 'initial',
        }}
      >
        {children}
        {lineResult && <CodeResult {...lineResult} variant="inline" />}
      </div>
    </div>
  );
};
