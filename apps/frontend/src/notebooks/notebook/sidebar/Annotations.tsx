import { Annotations as UIAnnotations } from '@decipad/ui';
import { createPortal } from 'react-dom';

type AnnotationsProps = {
  notebookId: string;
};

const Annotations: React.FC<AnnotationsProps> = ({ notebookId }) => {
  return createPortal(
    <UIAnnotations notebookId={notebookId} />,
    document.getElementById('oh-portal-my-portal')!
  );
};

export default Annotations;
