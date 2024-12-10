import { SourceTransform } from '../types';
import users from './users.sql?raw';
import campaigns from './campaigns.sql?raw';

export const hubspot: SourceTransform = {
  realm: 'crm',
  source: 'hubspot',
  sourceTableNames: ['owners', 'campaigns'],
  targetTables: [
    {
      tableName: 'users',
      description: 'CRM system users',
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
    {
      tableName: 'campaigns',
      description: 'CRM system campaigns',
      columns: [
        {
          name: 'Id',
          type: 'STRING',
          isNullable: true,
          description: 'The ID of the campaign',
        },
        {
          name: 'Name',
          type: 'STRING',
          isNullable: true,
          description: 'The name of the campaign',
        },
        {
          name: 'Type',
          type: 'STRING',
          isNullable: true,
          description: 'The type of campaign',
        },
        {
          name: 'SubType',
          type: 'STRING',
          isNullable: true,
          description: 'The subtype of campaign',
        },
        {
          name: 'Subject',
          type: 'STRING',
          isNullable: true,
          description: 'The subject of the campaign',
        },
        {
          name: 'AppId',
          type: 'STRING',
          isNullable: true,
          description: 'The ID of the app',
        },
        {
          name: 'AppName',
          type: 'STRING',
          isNullable: true,
          description: 'The name of the app',
        },
        {
          name: 'OpenCount',
          type: 'INTEGER',
          isNullable: true,
          description: 'Number of times the campaign was opened',
        },
        {
          name: 'SentCount',
          type: 'INTEGER',
          isNullable: true,
          description: 'Number of times the campaign was sent',
        },
        {
          name: 'ClickCount',
          type: 'INTEGER',
          isNullable: true,
          description: 'Number of clicks on the campaign',
        },
        {
          name: 'PrintCount',
          type: 'INTEGER',
          isNullable: true,
          description: 'Number of times the campaign was printed',
        },
        {
          name: 'ReplyCount',
          type: 'INTEGER',
          isNullable: true,
          description: 'Number of replies to the campaign',
        },
        {
          name: 'BounceCount',
          type: 'INTEGER',
          isNullable: true,
          description: 'Number of bounces for the campaign',
        },
        {
          name: 'DroppedCount',
          type: 'INTEGER',
          isNullable: true,
          description: 'Number of dropped messages for the campaign',
        },
        {
          name: 'ForwardCount',
          type: 'INTEGER',
          isNullable: true,
          description: 'Number of forwards of the campaign',
        },
        {
          name: 'DeferredCount',
          type: 'INTEGER',
          isNullable: true,
          description: 'Number of deferred messages for the campaign',
        },
        {
          name: 'DeliveredCount',
          type: 'INTEGER',
          isNullable: true,
          description: 'Number of delivered messages for the campaign',
        },
        {
          name: 'ProcessedCount',
          type: 'INTEGER',
          isNullable: true,
          description: 'Number of processed messages for the campaign',
        },
        {
          name: 'SpamReportCount',
          type: 'INTEGER',
          isNullable: true,
          description: 'Number of spam reports for the campaign',
        },
        {
          name: 'SuppressedCount',
          type: 'INTEGER',
          isNullable: true,
          description: 'Number of suppressed messages for the campaign',
        },
        {
          name: 'MtaDroppedCount',
          type: 'INTEGER',
          isNullable: true,
          description: 'Number of MTA dropped messages for the campaign',
        },
        {
          name: 'StatusChangeCount',
          type: 'INTEGER',
          isNullable: true,
          description: 'Number of status changes for the campaign',
        },
        {
          name: 'UnsubscribedCount',
          type: 'INTEGER',
          isNullable: true,
          description: 'Number of unsubscribes from the campaign',
        },
        {
          name: 'CreatedAt',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The creation date of the campaign',
        },
        {
          name: 'LastUpdated',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The last update date of the campaign',
        },
      ],
    },
  ], // TODO: add target tables
  getTargetTableTransformTemplate: (targetTableName) => {
    switch (targetTableName) {
      case 'users': {
        return users;
      }
      case 'campaigns': {
        return campaigns;
      }
    }
    throw new Error(
      `No transform template found for target table ${targetTableName}`
    );
  },
  sourceIdColumn: () => 'id',
};
