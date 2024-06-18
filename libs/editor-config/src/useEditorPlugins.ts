import { useContext, useMemo } from 'react';
import type { Computer } from '@decipad/computer-interfaces';
import type { MyPlatePlugin } from '@decipad/editor-types';
import type { UserInteraction } from '@decipad/react-contexts';
import type { Subject } from 'rxjs';
import { ClientEventsContext } from '@decipad/client-events';
import * as configuration from './configuration';

export interface CreateEditorProps {
  readOnly: boolean;
  computer?: Computer;
  interactions: Subject<UserInteraction>;
  onUpdateSuggestion: (params: { blockId: string; value: string }) => void;
}

export const useEditorPlugins = ({
  readOnly = false,
  computer,
  interactions,
  onUpdateSuggestion,
}: CreateEditorProps): MyPlatePlugin[] | undefined => {
  const events = useContext(ClientEventsContext);

  return useMemo(
    () =>
      !computer
        ? undefined
        : configuration.plugins({
            readOnly,
            computer,
            events,
            interactions,
            onUpdateSuggestion,
          }),
    [readOnly, computer, events, interactions, onUpdateSuggestion]
  );
};
