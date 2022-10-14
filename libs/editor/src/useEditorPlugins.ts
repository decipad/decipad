import { ClientEventsContext } from '@decipad/client-events';
import { Computer } from '@decipad/computer';
import { useNotebookTitlePlugin } from '@decipad/editor-plugins';
import { MyPlatePlugin } from '@decipad/editor-types';
import { useContext, useMemo } from 'react';
import { UserInteraction } from '@decipad/react-contexts';
import { Subject } from 'rxjs';
import * as configuration from './configuration';

export interface CreateEditorProps {
  notebookId: string;
  readOnly: boolean;
  computer?: Computer;
  notebookTitle: string;
  onNotebookTitleChange: (newValue: string) => void;
  interactions: Subject<UserInteraction>;
}

export const useEditorPlugins = ({
  readOnly = false,
  computer,
  notebookTitle,
  onNotebookTitleChange,
  interactions,
}: CreateEditorProps): MyPlatePlugin[] | undefined => {
  const notebookTitlePlugin = useNotebookTitlePlugin({
    notebookTitle,
    onNotebookTitleChange,
    readOnly,
  });

  const events = useContext(ClientEventsContext);

  return useMemo(
    () =>
      !computer || !events
        ? undefined
        : [
            ...configuration.plugins(computer, events, interactions),
            notebookTitlePlugin,
          ],
    [computer, notebookTitlePlugin, events, interactions]
  );
};
