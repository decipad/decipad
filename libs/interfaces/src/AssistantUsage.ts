export interface AssistantUsage {
  promptTokensUsed: number;
  completionTokensUsed: number;
  tokensLimit: number;
  extraTokens: number;
}
