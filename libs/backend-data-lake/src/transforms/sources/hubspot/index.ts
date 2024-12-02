import { SourceTransform } from '../types';
import users from './users.sql?raw';

export const hubspot: SourceTransform = {
  realm: 'crm',
  source: 'hubspot',
  sourceTableNames: ['owners'], // TODO: add source table names
  targetTables: [
    {
      tableName: 'users',
      description: 'CRM systemUsers',
      columns: [
        {
          name: 'Id',
          type: 'INTEGER',
          isNullable: true,
          description: 'The ID of the user',
        },
        {
          name: 'FirstName',
          type: 'STRING',
          isNullable: true,
          description: 'The first name of the user',
        },
        {
          name: 'LastName',
          type: 'STRING',
          isNullable: true,
          description: 'The last name of the user',
        },
        {
          name: 'Email',
          type: 'STRING',
          isNullable: true,
          description: 'The email of the user',
        },
        {
          name: 'Teams',
          type: 'JSON',
          isNullable: true,
          description: 'The teams of the user',
        },
        {
          name: 'CreatedAt',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The creation date of the user',
        },
        {
          name: 'UpdatedAt',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The update date of the user',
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
