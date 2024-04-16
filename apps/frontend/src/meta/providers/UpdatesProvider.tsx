import type { FC, PropsWithChildren } from 'react';
import { createContext, useEffect } from 'react';
import { noop } from '@decipad/utils';

export type UpdatesContextValue = {
  hasUpdate: boolean;
  triggerReload: () => void;
};

const UpdatesContext = createContext<UpdatesContextValue>({
  hasUpdate: false,
  triggerReload: noop,
});

let globalHasUpdate: UpdatesContextValue = {
  hasUpdate: false,
  triggerReload: noop,
};

export const UpdatesContextProvider: FC<
  PropsWithChildren<{
    hasUpdate: boolean;
    triggerReload: () => void;
  }>
> = ({ hasUpdate, triggerReload, children }) => {
  useEffect(() => {
    globalHasUpdate = { hasUpdate, triggerReload };
  }, [hasUpdate, triggerReload]);
  return (
    <UpdatesContext.Provider value={{ hasUpdate, triggerReload }}>
      {children}
    </UpdatesContext.Provider>
  );
};

export const hasUpdate = () => globalHasUpdate;
