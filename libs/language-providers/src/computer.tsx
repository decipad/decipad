import { FC, useState } from 'react';
import { Computer } from '@decipad/language';
import { ComputerContext } from '@decipad/react-contexts';

export const ComputerContextProvider: FC<{ computer?: Computer }> = ({
  children,
  computer,
}) => {
  const [value] = useState(() => computer ?? new Computer());
  return (
    <ComputerContext.Provider value={value}>
      {children}
    </ComputerContext.Provider>
  );
};
