import { GetNotebookAnnotationsQuery } from '@decipad/graphql-client';
import { createContext } from 'react';

export type AnnotationArray = NonNullable<
  GetNotebookAnnotationsQuery['getAnnotationsByPadId']
>;

export const AnnotationsContext = createContext<{
  annotations: AnnotationArray;
  articleRef: React.RefObject<HTMLElement>;
  scenarioId: string | null;
  expandedBlockId: string | null;
  setExpandedBlockId: (id: string | null) => void;
} | null>(null);
