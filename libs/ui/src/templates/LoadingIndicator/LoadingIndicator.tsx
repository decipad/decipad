import { FC } from 'react';
import { Loading } from '../../icons';
import { cssVar } from '../../primitives';

export const LoadingIndicator: FC = () => {
  return (
    <div
      css={{
        backgroundColor: cssVar('backgroundColor'),
        display: 'grid',
        placeItems: 'center',
        height: '100vh',
        width: '100vw',
        position: 'fixed',
        left: 0,
        top: 0,
        zIndex: 9999,
      }}
    >
      <div css={{ width: 'min(100%, 60px)', height: 'min(100%, 60px)' }}>
        <Loading />
      </div>
    </div>
  );
};
