import { Config } from './config';

export type Env = Record<string, string>;

type ISandboxEnvReturn = [Env, Config];

export function createSandboxEnv(workerId: number): ISandboxEnvReturn {
  const portBase = '' + (3333 + workerId * 100 - Math.ceil(Math.random() * 50));
  const tablesPort = portBase + '2'; // string concat, just like Architect does
  const eventsPort = portBase + '1'; // string concat, just like Architect does
  const env = {
    ...process.env,
    PORT: portBase,
    DECI_PORT: portBase,
    NEXTAUTH_URL: `http://localhost:${portBase}/api/auth`,
    ARC_EVENTS_PORT: eventsPort,
    ARC_TABLES_PORT: tablesPort,
    DECI_S3_ENDPOINT: `localhost:${portBase + '3'}`,
  };

  const remoteConfig = {
    apiPort: Number(portBase),
    tablesPort: Number(tablesPort),
  };

  // set some local environment variables
  // that some libraries need.
  process.env.ARC_TABLES_PORT = tablesPort;
  process.env.ARC_EVENTS_PORT = eventsPort;

  return [env, remoteConfig];
}
