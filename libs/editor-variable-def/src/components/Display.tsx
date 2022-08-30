import { ELEMENT_DISPLAY, PlateComponent } from '@decipad/editor-types';
import { useComputer, useResult } from '@decipad/react-contexts';
import { CodeResult } from 'libs/ui/src/organisms';
import { useState, useEffect } from 'react';

export const Display: PlateComponent = ({ attributes, element, children }) => {
  if (element?.type !== ELEMENT_DISPLAY) {
    throw new Error(`Expression is meant to render expression elements`);
  }
  const [results, setResults] = useState<Object>([]);

  const res = useResult(element.blockId);
  const computer = useComputer();

  useEffect(() => {
    computer.results.subscribe((v) => setResults(Object.keys(v.blockResults)));
  }, []);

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
        <select>
          {results.map((v) => (
            <option value={v}>{v}</option>
          ))}
        </select>
        {lineResult && <CodeResult {...lineResult} variant="inline" />}
      </div>
    </div>
  );
};
