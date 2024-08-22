import { FC, Suspense } from 'react';
import { ConnectionProps } from '../types';
import { Styles } from './styles';
import { Loading, OAuthConnections } from '../shared';
import { HubspotImportObjectList } from './HubspotImportObjectList';

export const HubspotConnection: FC<ConnectionProps> = (props) => {
  return (
    <Styles.OuterWrapper>
      <Styles.Wrapper>
        <Suspense>
          <OAuthConnections
            {...props}
            label="Select HubSpot Connection"
            provider="hubspot"
          />
          <HubspotImportObjectList {...props} />
          <Loading />
        </Suspense>
      </Styles.Wrapper>
    </Styles.OuterWrapper>
  );
};
