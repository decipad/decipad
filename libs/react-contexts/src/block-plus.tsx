import { createContext, FC, ReactNode, useContext } from 'react';

export const BlockPlusContext = createContext(false);
export const BlockPlusProvider: FC<{
  children?: ReactNode;
  clicked: boolean;
}> = ({ children, clicked }) => {
  // console.log('block plus context updated', { clicked, children });

  return (
    <BlockPlusContext.Provider value={clicked}>
      <div style={{ border: '1px solid yellow' }}>{children}</div>
    </BlockPlusContext.Provider>
  );
};
export const useIsPlusClicked = (): boolean => useContext(BlockPlusContext);
