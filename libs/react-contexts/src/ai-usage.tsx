import { AiUsage } from '@decipad/interfaces';
import {
  FC,
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
} from 'react';
import { create } from 'zustand';

const AiUsageContext = createContext<
  AiUsage & {
    addCreditsDialogOpen: boolean;
    updateUsage: (usage: AiUsage) => void;
    updateUsageQuotaLimit: (quotalimit: number) => void;
    setAddCreditsDialogOpen: (isOpen: boolean) => void;
  }
>({
  promptTokensUsed: 0,
  completionTokensUsed: 0,
  tokensQuotaLimit: 0,
  addCreditsDialogOpen: false,
  updateUsage: () => {},
  updateUsageQuotaLimit: () => {},
  setAddCreditsDialogOpen: () => {},
});

/**
 * We store is in a store because the user might go back to workspace.
 * at which point we would not do a graphql refetch, and so it would
 * default to whatever the tokens were when the user first loaded the app.
 *
 * Like this we can keep track.
 */
const persistentAiUsage = create<{
  promptTokens: number | undefined;
  completionTokens: number | undefined;
  quotaLimit: number | undefined;
  addCreditsDialogOpen: boolean;
  updateAiTokens: (prompt: number, completion: number) => void;
  updateQuotaLimit: (newLimit: number) => void;
  setAddCreditsDialogOpen: (isOpen: boolean) => void;
}>((set) => ({
  promptTokens: undefined,
  completionTokens: undefined,
  quotaLimit: undefined,
  addCreditsDialogOpen: false,
  updateAiTokens(promptTokens, completionTokens) {
    set(() => ({ promptTokens, completionTokens }));
  },
  updateQuotaLimit(quotaLimit: number) {
    set(() => ({ quotaLimit }));
  },
  setAddCreditsDialogOpen: (isOpen: boolean) =>
    set(() => ({ addCreditsDialogOpen: isOpen })),
}));

export const AiUsageProvider: FC<AiUsage & { children: ReactNode }> = ({
  promptTokensUsed,
  completionTokensUsed,
  tokensQuotaLimit,
  children,
}) => {
  // TODO: maybe a store is pretty overkill.
  // We can use context and have it a few levels up.

  const {
    promptTokens,
    completionTokens,
    quotaLimit,
    updateAiTokens,
    updateQuotaLimit,
    addCreditsDialogOpen,
    setAddCreditsDialogOpen,
  } = persistentAiUsage();

  useEffect(() => {
    if (promptTokens == null && completionTokens == null) {
      updateAiTokens(promptTokensUsed, completionTokensUsed);
    }

    if (quotaLimit == null) {
      updateQuotaLimit(tokensQuotaLimit ?? 0);
    }

    setAddCreditsDialogOpen(addCreditsDialogOpen);
  }, [
    completionTokens,
    completionTokensUsed,
    promptTokens,
    promptTokensUsed,
    quotaLimit,
    tokensQuotaLimit,
    addCreditsDialogOpen,
    updateAiTokens,
    updateQuotaLimit,
    setAddCreditsDialogOpen,
  ]);

  const updateUsage = useCallback(
    (usage: AiUsage) => {
      updateAiTokens(usage.promptTokensUsed, usage.completionTokensUsed);
    },
    [updateAiTokens]
  );

  const updateUsageQuotaLimit = useCallback(
    (newLimit: number) => {
      updateQuotaLimit(newLimit);
    },
    [updateQuotaLimit]
  );

  return (
    <AiUsageContext.Provider
      value={{
        promptTokensUsed: promptTokens ?? 0,
        completionTokensUsed: completionTokens ?? 0,
        // If we have an override quota limit (IE, user bought more tokens, then use it).
        // Otherwise default is fine.
        tokensQuotaLimit: quotaLimit ?? tokensQuotaLimit,
        updateUsage,
        updateUsageQuotaLimit,
        addCreditsDialogOpen,
        setAddCreditsDialogOpen,
      }}
    >
      {children}
    </AiUsageContext.Provider>
  );
};

export const useAiUsage = () => useContext(AiUsageContext);
