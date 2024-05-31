import type {
  PermissionType,
  GetScenariosByPadIdQuery,
  GetNotebookAnnotationsQuery,
  GetSuggestionsByScenarioIdQuery,
} from '@decipad/graphql-client';
import { createContext, useContext } from 'react';
import { ReplaySubject } from 'rxjs';
import { RequestMessage, ResponseMessage } from '@decipad/backendtypes';

export type AnnotationArray = NonNullable<
  GetNotebookAnnotationsQuery['getAnnotationsByPadId']
>;

export type ScenariosArray = NonNullable<
  GetScenariosByPadIdQuery['getScenariosByPadId']
>;

export type SuggestionsArray = NonNullable<
  GetSuggestionsByScenarioIdQuery['getSuggestionsByScenarioId']
>;

type AnnotationsContextValue = {
  setAnnotations: (annotations: AnnotationArray) => void;
  annotations: AnnotationArray | undefined;
  articleRef: React.RefObject<HTMLElement>;
  expandedBlockId: string | null;
  handleExpandedBlockId: (id: string | null) => void;
  permission: PermissionType | null;
  connectionState: string;
  connection: WebSocket | undefined;
  responseListener: ReplaySubject<ResponseMessage>;
  sendMessage: (message: RequestMessage) => void;
  scenarios: Map<string, { name: string; pad_id: string; user_id: string }>;
  activeScenario: string | undefined;
  setActiveScenario: (scenarioId: string | undefined) => void;
};

const AnnotationsContext = createContext<AnnotationsContextValue | null>(null);

export const AnnotationsProvider = AnnotationsContext.Provider;

export const useAnnotations = () => {
  const context = useContext(AnnotationsContext);
  if (!context) {
    throw new Error('useAnnotations must be used within a AnnotationsContext');
  }
  return context;
};
