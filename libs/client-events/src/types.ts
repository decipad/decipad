export type AnalyticsProviderApi = {
  identify: (userId: string, traits: Record<string, string>) => void;
  track: (event: string, properties: Record<string, string>) => void;
};
