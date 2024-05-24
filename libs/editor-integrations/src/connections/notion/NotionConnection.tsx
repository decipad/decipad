import type { FC } from 'react';
import { Suspense } from 'react';
import type { ConnectionProps } from '../types';
import { Styles } from './styles';
import { WorkspaceNotionConnections } from './WorkspaceConnection';
import { NotionPrivateDatabases } from './DatabaseSelector';

export const NotionConnection: FC<ConnectionProps> = (props) => {
  return (
    <Styles.OuterWrapper>
      <Styles.Wrapper>
        <Suspense>
          <WorkspaceNotionConnections {...props} />
          <NotionPrivateDatabases {...props} />
        </Suspense>
      </Styles.Wrapper>
    </Styles.OuterWrapper>
  );
};
