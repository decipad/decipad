import { createContext, FC, ReactNode, useContext } from 'react';
import { ExternalRefs } from '@decipad/editor-types';

type Callback = () => void;

const createExternalRefStore = (): ExternalRefs => {
  const map = new Map() as ExternalRefs;
  const { set, delete: del } = map;
  const callbacks: Array<Callback> = [];
  const onChange = (cb: Callback) => {
    callbacks.push(cb);
    return () => {
      const index = callbacks.indexOf(cb);
      if (index >= 0) {
        callbacks.splice(index, 1);
      }
    };
  };

  const notify = () => {
    for (const cb of callbacks) {
      try {
        cb();
      } catch (err) {
        console.error('Error caught notifying callback of change');
      }
    }
  };

  map.set = (...args) => {
    setTimeout(notify, 0);
    return set.apply(map, args);
  };
  map.delete = (...args) => {
    setTimeout(notify, 0);
    return del.apply(map, args);
  };
  map.onChange = onChange;

  return map;
};

export const EditorExternalRefContext = createContext(createExternalRefStore());
export const EditorExternalRefProvider: FC<{ children?: ReactNode }> = ({
  children,
}) => (
  <EditorExternalRefContext.Provider value={createExternalRefStore()}>
    {children}
  </EditorExternalRefContext.Provider>
);

export const useEditorExternalRefContext = (): ExternalRefs =>
  useContext(EditorExternalRefContext);
