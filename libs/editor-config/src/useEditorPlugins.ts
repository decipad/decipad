import { useContext, useEffect, useMemo, useRef } from 'react';
import { Computer } from '@decipad/computer';
import { Subject } from 'rxjs';
import type { MyPlatePlugin } from '@decipad/editor-types';
import type { UserInteraction } from '@decipad/react-contexts';
import { ClientEventsContext } from '@decipad/client-events';
import * as configuration from './configuration';

export interface CreateEditorProps {
  notebookId: string;
  readOnly: boolean;
  computer?: Computer;
  notebookTitle: string;
  onNotebookTitleChange: (newValue: string) => void;
  interactions: Subject<UserInteraction>;
}

console.log(useContext, useEffect, useMemo, useRef);
console.log(Computer, Subject, ClientEventsContext, configuration);

export const useEditorPlugins = ({
  readOnly = false,
  computer,
  notebookTitle,
  onNotebookTitleChange,
  interactions,
}: CreateEditorProps): MyPlatePlugin[] | undefined => {
  return useMemo(() => [], []);
};
