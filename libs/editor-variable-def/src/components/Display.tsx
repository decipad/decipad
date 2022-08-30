import { ELEMENT_DISPLAY, PlateComponent } from '@decipad/editor-types';
import { useComputer, useResult } from '@decipad/react-contexts';
import { CodeResult } from 'libs/ui/src/organisms';
import { useState, useEffect } from 'react';

export const Display: PlateComponent = ({ attributes, element, children }) => {
  if (element?.type !== ELEMENT_DISPLAY) {
    throw new Error(`Expression is meant to render expression elements`);
  }
  const [results, setResults] = useState<Array<string>>([]);
  const [selectedId, setSelectedId] = useState(element.blockId);

  const res = useResult(selectedId);
  const computer = useComputer();

  useEffect(() => {
    computer.results.subscribe((v) => {
      console.log(v.blockResults);
      setResults(Object.keys(v.blockResults));
    });
  }, [computer.results]);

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
        <select
          css={{
            fontSize: 16,
          }}
          onChange={(e) => setSelectedId(e.target.value)}
        >
          {results.map((v) => (
            <option value={v}>{v}</option>
          ))}
        </select>
        {lineResult && <CodeResult {...lineResult} variant="inline" />}
      </div>
    </div>
  );
};
