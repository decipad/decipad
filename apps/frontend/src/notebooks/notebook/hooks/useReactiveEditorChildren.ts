import { noop } from '@decipad/utils';
import { EditorController } from 'libs/notebook-tabs/src/EditorController';
import { useSyncExternalStore } from 'react';

// parser is not great but inspired by a interim hook in DataMode

export const useReactiveEditorChildren = ({
  tabIndex = 2,
  controller,
}: {
  tabIndex?: number;
  controller?: EditorController;
}): any => {
  const nodes = useSyncExternalStore(
    (listener) => {
      if (controller == null) {
        return noop;
      }

      const sub = controller.events.subscribe(listener);
      return () => sub.unsubscribe();
    },
    () => JSON.stringify(controller?.children[tabIndex]?.children ?? [])
  );

  return JSON.parse(nodes);
};
