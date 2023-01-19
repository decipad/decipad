import { createContext, FC, PropsWithChildren, useContext } from 'react';

export type UpdatesContextValue = boolean;

const UpdatesContext = createContext<UpdatesContextValue>(false);

export const UpdatesContextProvider: FC<
  PropsWithChildren<{
    hasUpdate: boolean;
  }>
> = ({ hasUpdate, children }) => {
  return (
    <UpdatesContext.Provider value={hasUpdate}>
      {children}
    </UpdatesContext.Provider>
  );
};

export const useHasUpdate = (): UpdatesContextValue =>
  useContext(UpdatesContext);
