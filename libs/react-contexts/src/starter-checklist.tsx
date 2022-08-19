import {
  createContext,
  Dispatch,
  FC,
  ReactNode,
  useContext,
  useReducer,
} from 'react';

export interface StarterChecklist {
  interact: {
    widget: boolean;
    table: boolean;
  };
}

export type StarterChecklistActions =
  | { type: 'interact-widget' }
  | { type: 'interact-table' };

interface StarterChecklistContext {
  checklist: StarterChecklist;
  checklistDispatch: Dispatch<StarterChecklistActions>;
}

const reducer = (
  state: StarterChecklist,
  action: StarterChecklistActions
): StarterChecklist => {
  switch (action.type) {
    case 'interact-widget':
      return {
        ...state,
        interact: {
          ...state.interact,
          widget: true,
        },
      };
    case 'interact-table':
      return {
        ...state,
        interact: {
          ...state.interact,
          table: true,
        },
      };
  }
};

const initialValue: StarterChecklist = {
  interact: {
    widget: false,
    table: false,
  },
};

const StarterContext = createContext<StarterChecklistContext>({
  checklist: initialValue,
  checklistDispatch: () => null,
});

export const StarterChecklistContextProvider: FC<{ children?: ReactNode }> = ({
  children,
}) => {
  const [checklist, checklistDispatch] = useReducer(reducer, initialValue);

  return (
    <StarterContext.Provider value={{ checklist, checklistDispatch }}>
      {children}
    </StarterContext.Provider>
  );
};

export const useStarterChecklist = (): StarterChecklistContext =>
  useContext(StarterContext);
