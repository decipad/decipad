import { FC, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { performanceTests } from './performanceTests';

export const PerformanceTest: FC = () => {
  const { testId } = useParams();
  const test = useMemo(
    () => performanceTests.find((t) => t.id === testId),
    [testId]
  );
  if (!test) {
    return <h1>Test not found</h1>;
  }
  return (
    <>
      <h1>${test.description}</h1>
    </>
  );
};
