import { PropsWithChildren, type FC } from 'react';
import { PerformanceTestList } from './PerformanceTestList';

export const Homepage: FC<PropsWithChildren> = () => {
  return (
    <>
      <h1>Performance</h1>
      <PerformanceTestList />
    </>
  );
};
