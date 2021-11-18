export interface WithLiveDocOptions {
  getVarName?: (previousVarName?: string) => Promise<string>;
}
