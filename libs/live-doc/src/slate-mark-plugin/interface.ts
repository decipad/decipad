export interface WithLiveDocOptions {
  hotkey?: string;
  getVarName?: (previousVarName?: string) => Promise<string>;
}
