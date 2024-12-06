import { useGetNotebookAnnotationsQuery } from '@decipad/graphql-client';
import { useNotebookWithIdState } from '@decipad/notebook-state';
import { Annotations as UIAnnotations } from '@decipad/ui';
import { FC, useEffect } from 'react';
import type { SidebarComponentProps } from './types';

const Annotations: FC<SidebarComponentProps> = ({ notebookId }) => {
  const [annotations, setAnnotations] = useNotebookWithIdState(
    (s) => [s.annotations, s.setAnnotations] as const
  );

  const [{ data }] = useGetNotebookAnnotationsQuery({
    variables: { notebookId },
  });

  useEffect(() => {
    const graphqlAnnotations = data?.getAnnotationsByPadId;

    if (graphqlAnnotations != null && annotations !== graphqlAnnotations) {
      setAnnotations(graphqlAnnotations);
    }
  }, [annotations, data?.getAnnotationsByPadId, setAnnotations]);

  return <UIAnnotations />;
};

export default Annotations;
