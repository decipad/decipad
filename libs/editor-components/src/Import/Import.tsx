import { ELEMENT_IMPORT, PlateComponent } from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { molecules } from '@decipad/ui';
import { getNodeString } from '@udecode/plate';
import { useEffect, useMemo, useState } from 'react';

export const Import: PlateComponent = ({ attributes, element }) => {
  assertElementType(element, ELEMENT_IMPORT);

  const [fetched, setFetched] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState<string | undefined>();

  const url = useMemo(() => getNodeString(element.children[0]), [element]);

  useEffect(() => {
    (async () => {
      if (!fetched && !fetching) {
        setFetching(true);
        const resp = await fetch(url);
        setFetched(true);
        if (!resp.ok) {
          setError(resp.statusText || 'Error fetching');
        }
      }
    })();
  }, [fetched, fetching, url]);

  return (
    <div {...attributes}>
      <molecules.Import
        url={getNodeString(element.children[0])}
        fetching={fetching}
        error={error}
      ></molecules.Import>
    </div>
  );
};
