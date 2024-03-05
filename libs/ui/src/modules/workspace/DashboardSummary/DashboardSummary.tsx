import { Button } from '../../../shared';
import * as Styled from './styles';

type Usage = {
  available: number;
  used: number;
};

type DashboardSummaryProps = {
  readonly name: string;
  readonly isPremium: boolean;
  readonly plan: string;
  readonly seats: Usage;
  readonly credits: Usage;
  readonly storage: Usage;
  readonly queries: Usage;
  readonly upgradeRoute: string;
  readonly settingsRoute: string;
};

export const DashboardSummary: React.FC<DashboardSummaryProps> = ({
  name,
  isPremium,
  plan,
  seats,
  credits,
  storage,
  queries,
  upgradeRoute,
  settingsRoute,
}) => {
  return (
    <Styled.Wrapper>
      <Styled.Header>
        <Styled.WorkspaceName>{name}</Styled.WorkspaceName>
      </Styled.Header>
      <Styled.ResourceList>
        <Styled.ResourceItem>
          <div>Plan</div>
          <div>{plan}</div>
        </Styled.ResourceItem>
        <Styled.ResourceItem>
          <div>Seats</div>
          <div>
            {seats.used} / {seats.available}
          </div>
        </Styled.ResourceItem>
        <Styled.ResourceItem>
          <div>Credits</div>
          <div>
            {credits.used} / {credits.available}
          </div>
        </Styled.ResourceItem>
        <Styled.ResourceItem>
          <div>Storage</div>
          <div>
            {storage.used} / {storage.available}mb
          </div>
        </Styled.ResourceItem>
        <Styled.ResourceItem>
          <div>Queries</div>
          <div>
            {queries.used} / {queries.available}
          </div>
        </Styled.ResourceItem>
      </Styled.ResourceList>
      {!isPremium && (
        <Button type="tertiaryAlt" href={upgradeRoute}>
          Upgrade workspace
        </Button>
      )}
    </Styled.Wrapper>
  );
};
