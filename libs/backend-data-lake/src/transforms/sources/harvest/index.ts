import { SourceTransform } from '../types';
import users from './users.sql?raw';
import clients from './clients.sql?raw';

export const harvest: SourceTransform = {
  realm: 'timetracking',
  source: 'harvest',
  sourceTableNames: ['users', 'clients'],
  targetTables: [
    {
      tableName: 'users',
      description: 'time-tracking system users',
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
          name: 'TimeZone',
          type: 'STRING',
          isNullable: true,
          description: 'The time zone of the user',
        },
        {
          name: 'IsContractor',
          type: 'BOOLEAN',
          isNullable: true,
          description: 'true if the user is a contractor',
        },
        {
          name: 'IsActive',
          type: 'BOOLEAN',
          isNullable: true,
          description: 'true if the user is active',
        },
        {
          name: 'Roles',
          type: 'JSON',
          isNullable: true,
          description: 'The roles of the user, an array of strings',
        },
        {
          name: 'WeeklyCapacity',
          type: 'INTEGER',
          isNullable: true,
          description:
            'The number of hours per week this person is available to work in seconds',
        },
        {
          name: 'CostRate',
          type: 'FLOAT',
          isNullable: true,
          description:
            'The cost rate to use for this user when calculating a project’s costs vs billable amount',
        },
        {
          name: 'DefaultHourlyRate',
          type: 'FLOAT',
          isNullable: true,
          description:
            'The billable rate to use for this user when they are added to a project',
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
    {
      tableName: 'clients',
      description: 'time-tracking system clients',
      columns: [
        {
          name: 'Id',
          type: 'STRING',
          isNullable: true,
          description: 'The ID of the client',
        },
        {
          name: 'Name',
          type: 'STRING',
          isNullable: true,
          description: 'The name of the client',
        },
        {
          name: 'IsActive',
          type: 'BOOLEAN',
          isNullable: true,
          description: 'true if the client is active',
        },
        {
          name: 'Currency',
          type: 'STRING',
          isNullable: true,
          description: 'The currency of the client',
        },
        {
          name: 'CreatedAt',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The creation date of the client',
        },
        {
          name: 'UpdatedAt',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The update date of the client',
        },
      ],
    },
  ],
  getTargetTableTransformTemplate: (targetTableName) => {
    switch (targetTableName) {
      case 'users': {
        return users;
      }
      case 'clients': {
        return clients;
      }
    }
    throw new Error(
      `No transform template found for target table ${targetTableName}`
    );
  },
};
