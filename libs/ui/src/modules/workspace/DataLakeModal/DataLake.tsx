import { FC } from 'react';

import { ActiveDataLake, ActiveDataLakeProps } from './ActiveDataLake';
import { Loading } from 'libs/ui/src/shared';

export interface DataLakeProps extends ActiveDataLakeProps {
  state: 'pending' | 'ready' | 'inactive';
}

export const DataLake: FC<DataLakeProps> = ({ state, ...rest }) => {
  if (state === 'ready') {
    return <ActiveDataLake {...rest} />;
  }
  if (state === 'pending') {
    return <Loading />;
  }
  return (
    <div>
      Your data lake is inactive. Please contact support if you need to activate
      it.
    </div>
  );
};
