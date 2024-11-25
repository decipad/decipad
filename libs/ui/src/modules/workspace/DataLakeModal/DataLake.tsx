import { FC } from 'react';

import { ActiveDataLake, ActiveDataLakeProps } from './ActiveDataLake';

export interface DataLakeProps extends ActiveDataLakeProps {
  state: 'active' | 'inactive';
}

export const DataLake: FC<DataLakeProps> = ({ state, ...rest }) => {
  if (state === 'active') {
    return <ActiveDataLake {...rest} />;
  }
  return (
    <div>
      Your data lake is inactive. Please contact support if you need to activate
      it.
    </div>
  );
};
