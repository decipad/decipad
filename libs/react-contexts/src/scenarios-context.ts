import { createContext, useContext } from 'react';
import { ReplaySubject } from 'rxjs';
import { RequestMessage, ResponseMessage } from '@decipad/backendtypes';

type ScenariosContextValue = {
  connectionState: string;
  connection: WebSocket | undefined;
  responseListener: ReplaySubject<ResponseMessage>;
  sendMessage: (message: RequestMessage) => void;
  scenarios: Map<string, { name: string; pad_id: string; user_id: string }>;
  activeScenario: string | undefined;
  setActiveScenario: (scenarioId: string | undefined) => void;
};

const ScenariosContext = createContext<ScenariosContextValue | null>(null);

export const ScenariosProvider = ScenariosContext.Provider;

export const useScenarios = () => {
  const context = useContext(ScenariosContext);
  if (!context) {
    throw new Error('useScenarios must be used within a ScenariosContext');
  }
  return context;
};
