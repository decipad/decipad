import { docs } from '@decipad/routing';
import { noop } from '@decipad/utils';
import { FC } from 'react';
import { GenericCursorAdd } from '../../icons';

import { DashboardDialogCTA } from '../DashboardDialogCTA/DashboardDialogCTA';

interface EmptyWorkspaceCtaProps {
  readonly onCreateNotebook?: () => void;
}

export const EmptyWorkspaceCta = ({
  onCreateNotebook = noop,
}: EmptyWorkspaceCtaProps): ReturnType<FC> => {
  return (
    <DashboardDialogCTA
      icon={<GenericCursorAdd />}
      primaryAction={onCreateNotebook}
      primaryText={'Create your first Notebook'}
      primaryActionLabel={'Create new notebook'}
      secondaryText={'Start modelling your finances, your work, etc'}
      secondaryActionLabel={'Explore templates'}
      secondaryActionHref={docs({}).page({ name: 'gallery' }).$}
    />
  );
};
