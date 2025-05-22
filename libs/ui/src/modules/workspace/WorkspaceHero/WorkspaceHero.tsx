import styled from '@emotion/styled';
import { PermissionType } from 'libs/ui/src/types';
import { useParams } from 'react-router-dom';
import { Deci } from '../../../icons';
import { cssVar, p32Medium } from '../../../primitives';
import { WorkspaceHeroHeader } from './WorkspaceHeroHeader.private';

type WorkspaceHeroProps = {
  name: string;
  isPremium: boolean;
  planName: string;
  membersCount: number;
  membersHref?: string;
  creditsHref?: string;
  permissionType?: PermissionType | null;
  onCreateNotebook?: () => Promise<void>;

  hasReachedAiLimit: boolean;
  aiCreditsLeft: number;
};

export const WorkspaceHero: React.FC<WorkspaceHeroProps> = ({
  membersHref,
  onCreateNotebook,
  permissionType,
}) => {
  const { '*': maybeWorkspaceFolder } = useParams();
  const isSharedWithMePage = maybeWorkspaceFolder?.includes('shared');

  return isSharedWithMePage ? (
    <Container>
      <WorkspaceHeroHeader />
      <div data-testid="workspace-hero-title">
        <Title>Shared with me</Title>
      </div>
    </Container>
  ) : (
    <Container>
      <WorkspaceHeroHeader
        membersHref={membersHref}
        onCreateNotebook={onCreateNotebook}
        permissionType={permissionType}
      />
      <div className="flex items-center gap-8 mt-12 mb-2">
        <DeciLogo children={<Deci />} />
        <div data-testid="workspace-hero-title">
          <Title>Talk to your business data!</Title>
        </div>
      </div>
    </Container>
  );
};

const Container = styled.div({
  padding: '16px 16px 24px 28px',

  borderBottom: `1px solid ${cssVar('borderSubdued')}`,
});

const DeciLogo = styled.div({
  height: '36px',
  width: '36px',
});

const Title = styled.h2(p32Medium, {
  color: cssVar('textHeavy'),
});
