import { useGetNotebookAnnotationsQuery } from '@decipad/graphql-client';
import { useNotebookWithIdState } from '@decipad/notebook-state';
import {
  IN_EDITOR_SIDEBAR_ID,
  Annotations as UIAnnotations,
} from '@decipad/ui';
import { FC, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

type AnnotationsProps = {
  notebookId: string;
};

const Annotations: FC<AnnotationsProps> = ({ notebookId }) => {
  const [annotations, setAnnotations] = useNotebookWithIdState(
    (s) => [s.annotations, s.setAnnotations] as const
  );

  const [{ data }] = useGetNotebookAnnotationsQuery({
    variables: { notebookId },
  });

  const [sidebarElement, setSidebarElement] = useState<HTMLElement | null>(
    null
  );

  useEffect(() => {
    const graphqlAnnotations = data?.getAnnotationsByPadId;

    if (graphqlAnnotations != null && annotations !== graphqlAnnotations) {
      setAnnotations(graphqlAnnotations);
    }
  }, [annotations, data?.getAnnotationsByPadId, setAnnotations]);

  useEffect(() => {
    const intervalId = setInterval(() => {
      const element = document.getElementById(IN_EDITOR_SIDEBAR_ID);
      if (element) {
        setSidebarElement(element);
        clearInterval(intervalId);
      }
    }, 100);

    return () => clearInterval(intervalId);
  }, []);

  return sidebarElement
    ? createPortal(<UIAnnotations />, sidebarElement)
    : null;
};

export default Annotations;
