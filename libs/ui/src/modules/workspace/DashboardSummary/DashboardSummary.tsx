import { Plus } from 'libs/ui/src/icons';
import { Button, IconButton } from '../../../shared';
import * as Styled from './styles';
import { useResourceUsage } from '@decipad/react-contexts';

type Usage = {
  available: number;
  used: number;
};

type DashboardSummaryProps = {
  readonly name: string;
  readonly isPremium: boolean;
  readonly plan?: string;
  readonly seats: Usage;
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
  storage,
  queries,
  upgradeRoute,
  settingsRoute,
}) => {
  const [openai] = useResourceUsage((state) => [state.openai]);

  return (
    <Styled.Wrapper>
      <Styled.Header>
        <Styled.WorkspaceName>{name}</Styled.WorkspaceName>
      </Styled.Header>
      <Styled.ResourceList>
        <Styled.ResourceItem>
          <Styled.ItemLabel>Plan</Styled.ItemLabel>
          <Styled.ItemValue>{plan}</Styled.ItemValue>
        </Styled.ResourceItem>
        <Styled.ResourceItem>
          <Styled.ItemLabel>Seats</Styled.ItemLabel>
          <Styled.ItemValue>
            <Styled.ItemValueHighlight>{seats.used}</Styled.ItemValueHighlight>{' '}
            of {seats.available}
          </Styled.ItemValue>
        </Styled.ResourceItem>
        <Styled.ResourceItem>
          <Styled.ItemLabel>AI credits</Styled.ItemLabel>
          <Styled.ItemValue>
            <Styled.ItemValueHighlight>{openai.used}</Styled.ItemValueHighlight>{' '}
            of {openai.limit}
          </Styled.ItemValue>
          <Styled.ItemButtonWrapper>
            <IconButton onClick={() => {}}>
              <Plus />
            </IconButton>
          </Styled.ItemButtonWrapper>
        </Styled.ResourceItem>
        <Styled.ResourceItem>
          <Styled.ItemLabel>Processing credits</Styled.ItemLabel>
          <Styled.ItemValue>
            <Styled.ItemValueHighlight>
              {queries.used}
            </Styled.ItemValueHighlight>{' '}
            of {queries.available}
          </Styled.ItemValue>
        </Styled.ResourceItem>
        <Styled.ResourceItem>
          <Styled.ItemLabel>Storage</Styled.ItemLabel>
          <Styled.ItemValue>
            <Styled.ItemValueHighlight>
              {storage.used}mb
            </Styled.ItemValueHighlight>{' '}
            of {storage.available}mb
          </Styled.ItemValue>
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
