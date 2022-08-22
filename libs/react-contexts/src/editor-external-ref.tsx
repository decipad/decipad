import { createContext, FC, ReactNode, useContext, useState } from 'react';
import {
  ExternalRefMap,
  ExternalRefs,
  OnChangeExternalRefMapCallback,
} from '@decipad/editor-types';

const createExternalRefStore = (): ExternalRefs => {
  const map = new Map() as ExternalRefs;
  const { set, delete: del } = map;
  const callbacks: Array<OnChangeExternalRefMapCallback> = [];
  const onChange = (cb: OnChangeExternalRefMapCallback) => {
    callbacks.push(cb);
    return () => {
      const index = callbacks.indexOf(cb);
      if (index >= 0) {
        callbacks.splice(index, 1);
      }
    };
  };

  const notify = (newMap: ExternalRefMap) => () => {
    for (const cb of callbacks) {
      try {
        cb(newMap);
      } catch (err) {
        console.error('Error caught notifying callback of change');
      }
    }
  };

  map.set = (...args) => {
    const ret = set.apply(map, args);
    setTimeout(notify(new Map(map)), 0);
    return ret;
  };
  map.delete = (...args) => {
    const ret = del.apply(map, args);
    setTimeout(notify(new Map(map)), 0);
    return ret;
  };
  map.onChange = onChange;

  return map;
};

export const EditorExternalRefContext = createContext(createExternalRefStore());
export const EditorExternalRefProvider: FC<{ children?: ReactNode }> = ({
  children,
}) => {
  const [refStore] = useState(createExternalRefStore);
  return (
    <EditorExternalRefContext.Provider value={refStore}>
      {children}
    </EditorExternalRefContext.Provider>
  );
};

export const useEditorExternalRefContext = (): ExternalRefs =>
  useContext(EditorExternalRefContext);
