import type {
  GetScenariosByPadIdQuery,
  GetNotebookAnnotationsQuery,
} from '@decipad/graphql-client';
import { createContext } from 'react';

export type AnnotationArray = NonNullable<
  GetNotebookAnnotationsQuery['getAnnotationsByPadId']
>;

export type ScenariosArray = NonNullable<
  GetScenariosByPadIdQuery['getScenariosByPadId']
>;

type AnnotationsContextValue = {
  annotations: AnnotationArray | undefined;
  articleRef: React.RefObject<HTMLElement>;
  scenarioId: string | null;
  scenarios: ScenariosArray;
  expandedBlockId: string | null;
  setExpandedBlockId: (id: string | null) => void;
};

export const AnnotationsContext = createContext<AnnotationsContextValue | null>(
  null
);
