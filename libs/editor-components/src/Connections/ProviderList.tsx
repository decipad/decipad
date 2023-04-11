import { ReactNode } from 'react';
import { ExternalProvider } from '@decipad/graphql-client';
import { Close } from 'libs/ui/src/icons';

interface DataSource {
  name: string;
  icon: ReactNode;
  provider: ExternalProvider | undefined;
}

export const ProviderList: Array<DataSource> = [
  {
    name: 'Google Sheet',
    icon: <Close />,
    provider: ExternalProvider.Gsheets,
  },
  {
    name: 'Web API',
    icon: <Close />,
    provider: ExternalProvider.Json,
  },
  {
    name: 'MySQL',
    icon: <Close />,
    provider: ExternalProvider.Mysql,
  },
  {
    name: 'MongoDB',
    icon: <Close />,
    provider: undefined,
  },
  {
    name: 'MSSQL',
    icon: <Close />,
    provider: undefined,
  },
  {
    name: 'Oracle',
    icon: <Close />,
    provider: ExternalProvider.Oracledb,
  },
  {
    name: 'Redshift',
    icon: <Close />,
    provider: ExternalProvider.Redshift,
  },
  {
    name: 'Postgres',
    icon: <Close />,
    provider: ExternalProvider.Postgresql,
  },
  {
    name: 'MariaDB',
    icon: <Close />,
    provider: ExternalProvider.Mariadb,
  },
  {
    name: 'Other SQL',
    icon: <Close />,
    provider: undefined,
  },
];
