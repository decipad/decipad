import { ELEMENT_DISPLAY, PlateComponent } from '@decipad/editor-types';
import { useComputer, useResult } from '@decipad/react-contexts';
import { MenuItem } from 'libs/ui/src/atoms';
import { MenuList } from 'libs/ui/src/molecules';
import { CodeResult } from 'libs/ui/src/organisms';
import { useState, useEffect } from 'react';

export const Display: PlateComponent = ({ attributes, element, children }) => {
  if (element?.type !== ELEMENT_DISPLAY) {
    throw new Error(`Expression is meant to render expression elements`);
  }
  const [results, setResults] = useState<Array<string>>([]);
  const [selectedId, setSelectedId] = useState(element.blockId);
  const [openMenu, setOpenMenu] = useState(false);

  const res = useResult(selectedId);
  const computer = useComputer();

  useEffect(() => {
    computer.results.subscribe((v) => {
      setResults(Object.keys(v.blockResults));
    });
  }, [computer]);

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
        <MenuList
          root
          open={openMenu}
          onChangeOpen={setOpenMenu}
          trigger={
            <div
              css={{
                width: '100%',
                height: 25,
                backgroundColor: '#FAFAFA',
                borderRadius: 8,
                padding: 8,
                fontSize: 12,
                cursor: 'pointer',
              }}
            >
              {selectedId}
            </div>
          }
          dropdown
        >
          {results.map((v) => (
            <MenuItem onSelect={() => setSelectedId(v)}>{v}</MenuItem>
          ))}
        </MenuList>
        {lineResult && <CodeResult {...lineResult} variant="inline" />}
      </div>
    </div>
  );
};
