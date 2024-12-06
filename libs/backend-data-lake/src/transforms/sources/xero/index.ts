import { SourceTransform } from '../types';
import users from './users.sql?raw';

export const xero: SourceTransform = {
  realm: 'accounting',
  source: 'xero',
  sourceTableNames: ['users'],
  targetTables: [
    {
      tableName: 'users',
      description: 'Xero users',
      columns: [
        {
          name: 'Id',
          type: 'STRING',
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
          name: 'Roles',
          type: 'JSON',
          isNullable: true,
          description: 'The roles of the user, an array of strings',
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
  ],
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
