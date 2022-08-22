import { createContext, FC, ReactNode, useContext, useReducer } from 'react';
import { ClientEvent, ClientEventsContext } from '@decipad/client-events';

export interface StarterChecklist {
  interact: {
    widget: boolean;
    table: boolean;
  };
}

export type StarterChecklistActions =
  | { type: 'interact-widget' }
  | { type: 'interact-table' };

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

const StarterContext = createContext<StarterChecklist>(initialValue);

/*
 *
 *
 */
export const StarterChecklistContextProvider: FC<{ children?: ReactNode }> = ({
  children,
}) => {
  const [checklist, checklistDispatch] = useReducer(reducer, initialValue);

  const analytics = useContext(ClientEventsContext);

  return (
    <StarterContext.Provider value={checklist}>
      <ClientEventsContext.Provider
        value={(clientEvent: ClientEvent) => {
          if (clientEvent.type === 'action') {
            // insert business logic here.
          }
          analytics(clientEvent);
        }}
      >
        {children}
      </ClientEventsContext.Provider>
    </StarterContext.Provider>
  );
};

export const useStarterChecklist = (): StarterChecklistContext =>
  useContext(StarterContext);
