import { dequal } from 'dequal';
import { useCallback, useEffect, useState } from 'react';
import {
  useUserQuery,
  useFulfilGoalMutation,
  useUpdateUserMutation,
} from '../../../graphql';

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

interface UseChecklistValue {
  checklistState: ChecklistState;
  createGoal: ReturnType<typeof useFulfilGoalMutation>['1'];
  updateUser: ReturnType<typeof useUpdateUserMutation>['1'];
}

export const useChecklist = ({
  isPublic,
}: UseChecklistProps): UseChecklistValue => {
  const [checklistResult] = useUserQuery();

  const [, createGoal] = useFulfilGoalMutation();
  const [, updateUser] = useUpdateUserMutation();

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

  return { checklistState, createGoal, updateUser };
};
