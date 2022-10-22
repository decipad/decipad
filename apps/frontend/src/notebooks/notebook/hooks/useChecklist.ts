import { dequal } from 'dequal';
import { useCallback, useEffect, useState } from 'react';
import { useUserQuery } from '../../../graphql';

interface NonEditorGoals {
  shared: boolean;
}

interface ChecklistState {
  goals: string[];
  nonEditorGoals: NonEditorGoals;
  hide: boolean;
}

interface UseChecklistProps {
  isPublic: boolean;
}

export const useChecklist = ({
  isPublic,
}: UseChecklistProps): ChecklistState => {
  const [checklistResult] = useUserQuery();
  const getState = useCallback((): ChecklistState => {
    const checklistState = checklistResult.data?.selfFulfilledGoals;
    const checklistHide = checklistResult.data?.self?.hideChecklist;
    return {
      goals: !checklistState ? [] : checklistState,
      nonEditorGoals: {
        shared: isPublic,
      },
      hide: !!checklistHide,
    };
  }, [
    checklistResult.data?.self?.hideChecklist,
    checklistResult.data?.selfFulfilledGoals,
    isPublic,
  ]);

  const [checklistState, setChecklistState] = useState(getState);

  useEffect(() => {
    const newState = getState();
    if (!dequal(checklistState, newState)) {
      setChecklistState(newState);
    }
  }, [checklistState, getState]);

  return checklistState;
};
