import { LoadingIndicator } from '@decipad/ui';
import { FC } from 'react';

export const Loading: FC = () => {
  return (
    <div
      style={{
        height: '100vh',
        width: '100vw',
        display: 'grid',
        placeItems: 'center',
      }}
    >
      <div style={{ width: '60px', height: '60px' }}>
        <LoadingIndicator />
      </div>
    </div>
  );
};
