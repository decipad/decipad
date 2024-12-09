import { SourceTransform } from '../types';
import users from './users.sql?raw';
import contacts from './contacts.sql?raw';

export const xero: SourceTransform = {
  realm: 'accounting',
  source: 'xero',
  sourceTableNames: ['users', 'contacts'],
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
    {
      tableName: 'contacts',
      description: 'Xero contacts',
      columns: [
        {
          name: 'Id',
          type: 'STRING',
          isNullable: true,
          description: 'The ID of the contact',
        },
        {
          name: 'Name',
          type: 'STRING',
          isNullable: true,
          description: 'The name of the contact',
        },
        {
          name: 'FirstName',
          type: 'STRING',
          isNullable: true,
          description: 'The first name of the contact',
        },
        {
          name: 'LastName',
          type: 'STRING',
          isNullable: true,
          description: 'The last name of the contact',
        },
        {
          name: 'Email',
          type: 'STRING',
          isNullable: true,
          description: 'The email of the contact',
        },
        {
          name: 'IsActive',
          type: 'BOOLEAN',
          isNullable: true,
          description: 'Whether the contact is active',
        },
        {
          name: 'AccountNumber',
          type: 'STRING',
          isNullable: true,
          description: 'The account number of the contact',
        },
        {
          name: 'CompanyNumber',
          type: 'STRING',
          isNullable: true,
          description: 'The company number of the contact',
        },
        {
          name: 'TaxNumber',
          type: 'STRING',
          isNullable: true,
          description: 'The tax number of the contact',
        },
        {
          name: 'isSupplier',
          type: 'BOOLEAN',
          isNullable: true,
          description: 'Whether the contact is a supplier',
        },
        {
          name: 'isCustomer',
          type: 'BOOLEAN',
          isNullable: true,
          description: 'Whether the contact is a customer',
        },
        {
          name: 'CreatedAt',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The creation date of the contact',
        },
        {
          name: 'UpdatedAt',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The update date of the contact',
        },
      ],
    },
  ],
  getTargetTableTransformTemplate: (targetTableName) => {
    switch (targetTableName) {
      case 'users': {
        return users;
      }
      case 'contacts': {
        return contacts;
      }
    }
    throw new Error(
      `No transform template found for target table ${targetTableName}`
    );
  },
};
