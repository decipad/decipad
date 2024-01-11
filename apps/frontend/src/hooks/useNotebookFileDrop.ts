import { useCallback, useMemo } from 'react';
import { useNotebookMetaData } from '@decipad/react-contexts';
import { useToast } from '@decipad/toast';
import { Observable, Subject } from 'rxjs';

interface UseNotebookFileDropResult {
  onDrop: (file: File) => void;
  fileDrop$: Observable<File>;
}

export const useNotebookFileDrop = (): UseNotebookFileDropResult => {
  const toast = useToast();
  const [isAssistantOpen] = useNotebookMetaData((state) => [state.aiMode]);
  const fileDrop$ = useMemo(() => new Subject<File>(), []);

  return {
    onDrop: useCallback(
      (file) => {
        if (!isAssistantOpen) {
          toast.warning('Please open the AI assistant first');
        } else {
          fileDrop$.next(file);
        }
      },
      [fileDrop$, isAssistantOpen, toast]
    ),
    fileDrop$: fileDrop$.asObservable(),
  };
};
