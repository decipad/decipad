export type AnalyticsProviderApi = {
  identify: (userId: string, traits: Record<string, unknown>) => void;
  track: (event: string, properties?: Record<string, unknown>) => void;
  page: (page: string) => void;
};
