import { SourceTransform } from '../types';
import users from './users.sql?raw';

export const hubspot: SourceTransform = {
  realm: 'crm',
  source: 'hubspot',
  sourceTableNames: ['owners'], // TODO: add source table names
  targetTables: [
    {
      tableName: 'users',
      columns: [
        {
          name: 'Id',
          type: 'INTEGER',
          isNullable: true,
        },
        {
          name: 'FirstName',
          type: 'STRING',
          isNullable: true,
        },
        {
          name: 'LastName',
          type: 'STRING',
          isNullable: true,
        },
        {
          name: 'Email',
          type: 'STRING',
          isNullable: true,
        },
        {
          name: 'Teams',
          type: 'STRING',
          isNullable: true,
        },
        {
          name: 'CreatedAt',
          type: 'TIMESTAMP',
          isNullable: true,
        },
        {
          name: 'UpdatedAt',
          type: 'TIMESTAMP',
          isNullable: true,
        },
      ],
    },
  ], // TODO: add target tables
  getTargetTableTransformTemplate: (targetTableName) => {
    switch (targetTableName) {
      case 'users': {
        return users;
      }
    }
    throw new Error(
      `No transform template found for target table ${targetTableName}`
    );
  },
};
