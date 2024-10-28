import { useEffect, useState } from 'react';
import { assert } from '@decipad/utils';
import { EditorController } from 'libs/notebook-tabs/src/EditorController';

export const useFilters = (controller: EditorController) => {
  const [children, setChildren] = useState(controller?.children);

  // TODO use this to subscribe to changes!
  useEffect(() => {
    controller?.events.subscribe(() => {
      // YOLO!
      setTimeout(() => {
        setChildren(controller?.children);
      }, 0);
    });
  }, []);

  const filters = children?.flatMap((child) => {
    if (child.type !== 'tab') return [];
    return child.children.flatMap((grandchild) => {
      if (grandchild.type !== 'integration-block') return [];
      assert(grandchild.id != null);

      return (
        grandchild.filters?.map((filter, i) => ({
          ...filter,
          integrationId: grandchild.id as string,
          filterIndex: i,
        })) || []
      );
    });
  });

  return filters;
};
