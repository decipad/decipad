import { SourceTransform } from '../types';
import users from './users.sql?raw';
import campaigns from './campaigns.sql?raw';
import contacts from './contacts.sql?raw';
import companies from './companies.sql?raw';
import deals from './deals.sql?raw';

export const hubspot: SourceTransform = {
  realm: 'crm',
  source: 'hubspot',
  sourceTableNames: ['owners', 'campaigns', 'contacts', 'companies', 'deals'],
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
    {
      tableName: 'contacts',
      description: 'CRM system contacts',
      columns: [
        {
          name: 'Id',
          type: 'STRING',
          isNullable: true,
          description: 'The ID of the contact',
        },
        {
          name: 'IsArchived',
          type: 'BOOLEAN',
          isNullable: true,
          description: 'Whether the contact is archived',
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
          description: 'The email address of the contact',
        },
        {
          name: 'Phone',
          type: 'STRING',
          isNullable: true,
          description: 'The phone number of the contact',
        },
        {
          name: 'Website',
          type: 'STRING',
          isNullable: true,
          description: 'The website of the contact',
        },
        {
          name: 'JobFunction',
          type: 'STRING',
          isNullable: true,
          description: 'The job function of the contact',
        },
        {
          name: 'Type',
          type: 'STRING',
          isNullable: true,
          description: 'The type of contact',
        },
        {
          name: 'CompanySize',
          type: 'STRING',
          isNullable: true,
          description: "The size of the contact's company",
        },
        {
          name: 'Company',
          type: 'STRING',
          isNullable: true,
          description: 'The company name of the contact',
        },
        {
          name: 'Country',
          type: 'STRING',
          isNullable: true,
          description: 'The country of the contact',
        },
        {
          name: 'State',
          type: 'STRING',
          isNullable: true,
          description: 'The state/region of the contact',
        },
        {
          name: 'Industry',
          type: 'STRING',
          isNullable: true,
          description: 'The industry of the contact',
        },
        {
          name: 'NumEmployees',
          type: 'INTEGER',
          isNullable: true,
          description: "The number of employees at the contact's company",
        },
        {
          name: 'AnnualRevenue',
          type: 'FLOAT',
          isNullable: true,
          description: "The annual revenue of the contact's company",
        },
        {
          name: 'CloseDate',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The close date for the contact',
        },
        {
          name: 'DaysToClose',
          type: 'INTEGER',
          isNullable: true,
          description: 'The number of days to close',
        },
        {
          name: 'TotalRevenue',
          type: 'FLOAT',
          isNullable: true,
          description: 'The total revenue associated with the contact',
        },
        {
          name: 'LifecycleStage',
          type: 'STRING',
          isNullable: true,
          description: 'The lifecycle stage of the contact',
        },
        {
          name: 'AcquisitionSource',
          type: 'STRING',
          isNullable: true,
          description: 'The source of acquisition for the contact',
        },
        {
          name: 'RecentDealAmount',
          type: 'FLOAT',
          isNullable: true,
          description: 'The amount of the most recent deal',
        },
        {
          name: 'CurrentlyInWorkflow',
          type: 'BOOLEAN',
          isNullable: true,
          description: 'Whether the contact is currently in a workflow',
        },
        {
          name: 'AnalyticsSource',
          type: 'STRING',
          isNullable: true,
          description: 'The analytics source of the contact',
        },
        {
          name: 'MarketableStatus',
          type: 'STRING',
          isNullable: true,
          description: 'The marketable status of the contact',
        },
        {
          name: 'LeadStatus',
          type: 'STRING',
          isNullable: true,
          description: 'The lead status of the contact',
        },
        {
          name: 'LastContacted',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'When the contact was last contacted',
        },
        {
          name: 'FirstConversionDate',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The date of first conversion',
        },
        {
          name: 'RecentConversionDate',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The date of most recent conversion',
        },
        {
          name: 'FirstUrl',
          type: 'STRING',
          isNullable: true,
          description: 'The first URL visited by the contact',
        },
        {
          name: 'FirstOutreachDate',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The date of first outreach',
        },
        {
          name: 'RegistrationMethod',
          type: 'STRING',
          isNullable: true,
          description: 'The method of registration',
        },
        {
          name: 'TimeInOpportunity',
          type: 'STRING',
          isNullable: true,
          description: 'Time spent in opportunity stage',
        },
        {
          name: 'FirstDealCreatedDate',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The date when first deal was created',
        },
        {
          name: 'RecentDealCloseDate',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The close date of most recent deal',
        },
        {
          name: 'DateEnteredCustomer',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The date when contact became a customer',
        },
        {
          name: 'DateEnteredOpportunity',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The date when contact became an opportunity',
        },
        {
          name: 'LastSalesActivityDate',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The date of last sales activity',
        },
        {
          name: 'LastSalesActivityType',
          type: 'STRING',
          isNullable: true,
          description: 'The type of last sales activity',
        },
        {
          name: 'LifecycleStageLeadDate',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The date when contact entered lead stage',
        },
        {
          name: 'OwnerUserId',
          type: 'STRING',
          isNullable: true,
          description: 'The ID of the contact owner',
        },
        {
          name: 'AssociatedCompanyId',
          type: 'STRING',
          isNullable: true,
          description: 'The ID of the associated company',
        },
        {
          name: 'CreatedAt',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The creation date of the contact',
        },
        {
          name: 'LastUpdated',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The last update date of the contact',
        },
      ],
    },
    {
      tableName: 'companies',
      description: 'CRM system companies',
      columns: [
        {
          name: 'Id',
          type: 'STRING',
          isNullable: true,
          description: 'The ID of the company',
        },
        {
          name: 'IsArchived',
          type: 'BOOLEAN',
          isNullable: true,
          description: 'Whether the company is archived',
        },
        {
          name: 'Name',
          type: 'STRING',
          isNullable: true,
          description: 'The name of the company',
        },
        {
          name: 'Type',
          type: 'STRING',
          isNullable: true,
          description: 'The type of company',
        },
        {
          name: 'Country',
          type: 'STRING',
          isNullable: true,
          description: 'The country of the company',
        },
        {
          name: 'State',
          type: 'STRING',
          isNullable: true,
          description: 'The state/region of the company',
        },
        {
          name: 'Industry',
          type: 'STRING',
          isNullable: true,
          description: 'The industry of the company',
        },
        {
          name: 'NumEmployees',
          type: 'INTEGER',
          isNullable: true,
          description: 'The number of employees at the company',
        },
        {
          name: 'AnnualRevenue',
          type: 'FLOAT',
          isNullable: true,
          description: 'The annual revenue of the company',
        },
        {
          name: 'TotalRevenue',
          type: 'FLOAT',
          isNullable: true,
          description: 'The total revenue of the company',
        },
        {
          name: 'NumberOfEmployees',
          type: 'INTEGER',
          isNullable: true,
          description: 'The number of employees at the company',
        },
        {
          name: 'TotalMoneyRaised',
          type: 'FLOAT',
          isNullable: true,
          description: 'The total amount of money raised by the company',
        },
        {
          name: 'LifecycleStage',
          type: 'STRING',
          isNullable: true,
          description: 'The lifecycle stage of the company',
        },
        {
          name: 'LeadStatus',
          type: 'STRING',
          isNullable: true,
          description: 'The lead status of the company',
        },
        {
          name: 'TimeInLead',
          type: 'INTEGER',
          isNullable: true,
          description: 'The time spent in lead stage',
        },
        {
          name: 'DaysToClose',
          type: 'INTEGER',
          isNullable: true,
          description: 'The number of days to close',
        },
        {
          name: 'NumOpenDeals',
          type: 'INTEGER',
          isNullable: true,
          description: 'The number of open deals',
        },
        {
          name: 'RecentDealAmount',
          type: 'FLOAT',
          isNullable: true,
          description: 'The amount of the most recent deal',
        },
        {
          name: 'AnalyticsSource',
          type: 'STRING',
          isNullable: true,
          description: 'The analytics source',
        },
        {
          name: 'MarketableStatus',
          type: 'STRING',
          isNullable: true,
          description: 'The marketable status of the company',
        },
        {
          name: 'TotalDealValue',
          type: 'FLOAT',
          isNullable: true,
          description: 'The total value of all deals',
        },
        {
          name: 'LastContacted',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'When the company was last contacted',
        },
        {
          name: 'NumAssociatedDeals',
          type: 'INTEGER',
          isNullable: true,
          description: 'The number of associated deals',
        },
        {
          name: 'FirstConversionDate',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The date of first conversion',
        },
        {
          name: 'DateEnteredLead',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The date entered lead stage',
        },
        {
          name: 'CreatedByUserId',
          type: 'STRING',
          isNullable: true,
          description: 'The ID of the user who created the company',
        },
        {
          name: 'FirstContactCreatedate',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The date first contact was created',
        },
        {
          name: 'DateEnteredCustomer',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The date entered customer stage',
        },
        {
          name: 'DateEnteredOpportunity',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The date entered opportunity stage',
        },
        {
          name: 'LastSalesActivityDate',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The date of last sales activity',
        },
        {
          name: 'LastSalesActivityType',
          type: 'STRING',
          isNullable: true,
          description: 'The type of last sales activity',
        },
        {
          name: 'TargetAccountProbability',
          type: 'FLOAT',
          isNullable: true,
          description: 'The probability of becoming a target account',
        },
        {
          name: 'LastMeetingBooked',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The date of last meeting booked',
        },
        {
          name: 'AnalyticsLatestSource',
          type: 'STRING',
          isNullable: true,
          description: 'The latest analytics source',
        },
        {
          name: 'AnalyticsLatestSourceTimestamp',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The timestamp of latest analytics source',
        },
        {
          name: 'AnalyticsNumVisits',
          type: 'INTEGER',
          isNullable: true,
          description: 'The number of analytics visits',
        },
        {
          name: 'AnalyticsNumPageviews',
          type: 'INTEGER',
          isNullable: true,
          description: 'The number of analytics pageviews',
        },
        {
          name: 'AnalyticsFirstVisitTimestamp',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The timestamp of first analytics visit',
        },
        {
          name: 'CreatedAt',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The creation date of the company',
        },
        {
          name: 'LastUpdated',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The last update date of the company',
        },
      ],
    },
    {
      tableName: 'deals',
      description: 'CRM system deals',
      columns: [
        {
          name: 'Id',
          type: 'STRING',
          isNullable: true,
          description: 'The ID of the deal',
        },
        {
          name: 'IsClosed',
          type: 'BOOLEAN',
          isNullable: true,
          description: 'Whether the deal is closed',
        },
        {
          name: 'Name',
          type: 'STRING',
          isNullable: true,
          description: 'The name of the deal',
        },
        {
          name: 'Type',
          type: 'STRING',
          isNullable: true,
          description: 'The type of deal',
        },
        {
          name: 'DaysToClose',
          type: 'INTEGER',
          isNullable: true,
          description: 'Number of days to close the deal',
        },
        {
          name: 'DealScore',
          type: 'INTEGER',
          isNullable: true,
          description: 'The score of the deal',
        },
        {
          name: 'ClosedAmount',
          type: 'FLOAT',
          isNullable: true,
          description: 'The closed amount of the deal',
        },
        {
          name: 'IsClosedWon',
          type: 'BOOLEAN',
          isNullable: true,
          description: 'Whether the deal was won',
        },
        {
          name: 'ClosedWonDate',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The date when deal was won',
        },
        {
          name: 'ClosedWonReason',
          type: 'STRING',
          isNullable: true,
          description: 'The reason why deal was won',
        },
        {
          name: 'IsClosedLost',
          type: 'BOOLEAN',
          isNullable: true,
          description: 'Whether the deal was lost',
        },
        {
          name: 'ClosedLostReason',
          type: 'STRING',
          isNullable: true,
          description: 'The reason why deal was lost',
        },
        {
          name: 'CloseDate',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The close date of the deal',
        },
        {
          name: 'ForecastAmount',
          type: 'FLOAT',
          isNullable: true,
          description: 'The forecasted amount of the deal',
        },
        {
          name: 'DealStageProbability',
          type: 'FLOAT',
          isNullable: true,
          description: 'The probability of deal stage',
        },
        {
          name: 'OwnerUserId',
          type: 'STRING',
          isNullable: true,
          description: 'The ID of the deal owner',
        },
        {
          name: 'AnalyticsSource',
          type: 'STRING',
          isNullable: true,
          description: 'The analytics source of the deal',
        },
        {
          name: 'LastContacted',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The date of last contact',
        },
        {
          name: 'CreatedAt',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The creation date of the deal',
        },
        {
          name: 'LastUpdated',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The last update date of the deal',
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
      case 'contacts': {
        return contacts;
      }
      case 'companies': {
        return companies;
      }
      case 'deals': {
        return deals;
      }
    }
    throw new Error(
      `No transform template found for target table ${targetTableName}`
    );
  },
  sourceIdColumn: () => 'id',
};
