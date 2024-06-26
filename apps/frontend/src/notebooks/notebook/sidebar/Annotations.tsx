import {
  AnnotationsSidebar as UIAnnotationsSidebar,
  Annotations as UIAnnotations,
  Scenarios as UIScenarios,
} from '@decipad/ui';

type AnnotationsProps = {
  notebookId: string;
};

const Annotations: React.FC<AnnotationsProps> = ({ notebookId }) => {
  return (
    <UIAnnotationsSidebar>
      <UIAnnotations notebookId={notebookId} />
      <UIScenarios />
    </UIAnnotationsSidebar>
  );
};

export default Annotations;
