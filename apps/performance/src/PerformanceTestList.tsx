import { FC } from 'react';
import { performanceTests } from './performanceTests';
import { Link } from 'react-router-dom';

export const PerformanceTestList: FC = () => {
  return (
    <>
      <h2>Performance tests:</h2>
      {performanceTests.map((test) => (
        <div key={test.id}>
          <Link to={`/performance/tests/${test.id}`}>
            <h3>{test.title}</h3>
          </Link>
          <p>{test.description}</p>
        </div>
      ))}
    </>
  );
};
