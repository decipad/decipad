import { app as getAppConfig } from '@decipad/backend-config';

export const computerResultFilePath = (notebookId: string): string => {
  const appConfig = getAppConfig();
  return `${appConfig.urlBase}${appConfig.apiPathBase}/pads/${notebookId}/result-cache`;
};
