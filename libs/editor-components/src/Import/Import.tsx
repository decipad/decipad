import { ELEMENT_IMPORT, PlateComponent } from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { molecules } from '@decipad/ui';
import { useEffect, useState } from 'react';
import { DraggableBlock } from '../block-management';

export const Import: PlateComponent = ({ attributes, element }) => {
  assertElementType(element, ELEMENT_IMPORT);

  const [fetched, setFetched] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    (async () => {
      if (!fetched && !fetching) {
        setFetching(true);
        let resp: Response | undefined;
        try {
          resp = await fetch(element.url);
        } catch (err) {
          setError((err as Error).message);
        } finally {
          setFetched(true);
          setFetching(false);
        }
        if (resp && !resp.ok) {
          setError(resp.statusText || 'Error fetching');
        }
      }
    })();
  }, [element.url, fetched, fetching]);

  return (
    <div {...attributes}>
      <DraggableBlock blockKind="paragraph" element={element}>
        <molecules.Import
          url={element.url}
          fetching={fetching}
          error={error}
        ></molecules.Import>
      </DraggableBlock>
    </div>
  );
};
