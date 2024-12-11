import { SourceTransform } from '../types';
import users from './users.sql?raw';
import contacts from './contacts.sql?raw';
import invoices from './invoices.sql?raw';
import bankTransactions from './bank_transactions.sql?raw';
import bankTransfers from './bank_transfers.sql?raw';
import payments from './payments.sql?raw';

export const xero: SourceTransform = {
  realm: 'accounting',
  source: 'xero',
  sourceTableNames: [
    'users',
    'contacts',
    'invoices',
    'bank_transactions',
    'bank_transfers',
    'payments',
  ],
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
    {
      tableName: 'invoices',
      description: 'Xero invoices',
      columns: [
        {
          name: 'Id',
          type: 'STRING',
          isNullable: true,
          description: 'The ID of the invoice',
        },
        {
          name: 'ContactId',
          type: 'STRING',
          isNullable: true,
          description: 'The ID of the contact',
        },
        {
          name: 'InvoiceNumber',
          type: 'STRING',
          isNullable: true,
          description: 'The number of the invoice',
        },
        {
          name: 'InvoiceDate',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The date of the invoice',
        },
        {
          name: 'Reference',
          type: 'STRING',
          isNullable: true,
          description: 'The reference of the invoice',
        },
        {
          name: 'DueDate',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The due date of the invoice',
        },
        {
          name: 'IsAccRec',
          type: 'BOOLEAN',
          isNullable: true,
          description: 'Whether this is an accounts receivable invoice',
        },
        {
          name: 'IsAccPay',
          type: 'BOOLEAN',
          isNullable: true,
          description: 'Whether this is an accounts payable invoice',
        },
        {
          name: 'IsDraft',
          type: 'BOOLEAN',
          isNullable: true,
          description: 'Whether the invoice is in draft status',
        },
        {
          name: 'IsAuthorised',
          type: 'BOOLEAN',
          isNullable: true,
          description: 'Whether the invoice is authorised',
        },
        {
          name: 'IsPaid',
          type: 'BOOLEAN',
          isNullable: true,
          description: 'Whether the invoice is paid',
        },
        {
          name: 'IsVoided',
          type: 'BOOLEAN',
          isNullable: true,
          description: 'Whether the invoice is voided',
        },
        {
          name: 'IsDeleted',
          type: 'BOOLEAN',
          isNullable: true,
          description: 'Whether the invoice is deleted',
        },
        {
          name: 'SubTotal',
          type: 'FLOAT',
          isNullable: true,
          description: 'The subtotal amount of the invoice',
        },
        {
          name: 'TotalTax',
          type: 'FLOAT',
          isNullable: true,
          description: 'The total tax amount of the invoice',
        },
        {
          name: 'TotalDiscount',
          type: 'FLOAT',
          isNullable: true,
          description: 'The total discount amount of the invoice',
        },
        {
          name: 'Total',
          type: 'FLOAT',
          isNullable: true,
          description: 'The total amount of the invoice',
        },
        {
          name: 'AmountPaid',
          type: 'FLOAT',
          isNullable: true,
          description: 'The amount paid on the invoice',
        },
        {
          name: 'AmountCredited',
          type: 'FLOAT',
          isNullable: true,
          description: 'The amount credited on the invoice',
        },
        {
          name: 'SentToContact',
          type: 'BOOLEAN',
          isNullable: true,
          description: 'Whether the invoice has been sent to the contact',
        },
        {
          name: 'FullyPaidOnDate',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The date the invoice was fully paid',
        },
        {
          name: 'PlannedPaymentDate',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The planned payment date for the invoice',
        },
        {
          name: 'ExpectedPaymentDate',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The expected payment date for the invoice',
        },
        {
          name: 'CreatedAt',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The creation date of the invoice',
        },
        {
          name: 'UpdatedAt',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The last update date of the invoice',
        },
      ],
    },
    {
      tableName: 'bank_transactions',
      description: 'Xero bank transactions',
      columns: [
        {
          name: 'Id',
          type: 'STRING',
          isNullable: true,
          description: 'The ID of the bank transaction',
        },
        {
          name: 'IsReceive',
          type: 'BOOLEAN',
          isNullable: true,
          description: 'Whether this is a receive transaction',
        },
        {
          name: 'IsSpend',
          type: 'BOOLEAN',
          isNullable: true,
          description: 'Whether this is a spend transaction',
        },
        {
          name: 'IsPrePayment',
          type: 'BOOLEAN',
          isNullable: true,
          description: 'Whether this is a pre-payment transaction',
        },
        {
          name: 'ContactID',
          type: 'STRING',
          isNullable: true,
          description: 'The ID of the contact associated with this transaction',
        },
        {
          name: 'TransactionDate',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The date of the transaction',
        },
        {
          name: 'IsReconciled',
          type: 'BOOLEAN',
          isNullable: true,
          description: 'Whether the transaction has been reconciled',
        },
        {
          name: 'Reference',
          type: 'STRING',
          isNullable: true,
          description: 'The reference for the transaction',
        },
        {
          name: 'SubTotal',
          type: 'FLOAT',
          isNullable: true,
          description: 'The subtotal amount of the transaction',
        },
        {
          name: 'TotalTax',
          type: 'FLOAT',
          isNullable: true,
          description: 'The total tax amount of the transaction',
        },
        {
          name: 'Total',
          type: 'FLOAT',
          isNullable: true,
          description: 'The total amount of the transaction',
        },
        {
          name: 'CurrencyCode',
          type: 'STRING',
          isNullable: true,
          description: 'The currency code for the transaction',
        },
        {
          name: 'CurrencyRate',
          type: 'FLOAT',
          isNullable: true,
          description: 'The exchange rate for the transaction currency',
        },
        {
          name: 'IsAuthorized',
          type: 'BOOLEAN',
          isNullable: true,
          description: 'Whether the transaction is authorized',
        },
        {
          name: 'IsDeleted',
          type: 'BOOLEAN',
          isNullable: true,
          description: 'Whether the transaction has been deleted',
        },
        {
          name: 'CreatedAt',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The creation date of the transaction',
        },
        {
          name: 'UpdatedAt',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The last update date of the transaction',
        },
      ],
    },
    {
      tableName: 'bank_transfers',
      description: 'Xero bank transfers',
      columns: [
        {
          name: 'Id',
          type: 'STRING',
          isNullable: true,
          description: 'The ID of the bank transfer',
        },
        {
          name: 'Date',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The date of the bank transfer',
        },
        {
          name: 'CurrencyRate',
          type: 'FLOAT',
          isNullable: true,
          description: 'The exchange rate for the transfer',
        },
        {
          name: 'FromBankTransactionID',
          type: 'STRING',
          isNullable: true,
          description: 'The ID of the source bank transaction',
        },
        {
          name: 'ToBankTransactionID',
          type: 'STRING',
          isNullable: true,
          description: 'The ID of the destination bank transaction',
        },
        {
          name: 'FromBankAccountID',
          type: 'STRING',
          isNullable: true,
          description: 'The ID of the source bank account',
        },
        {
          name: 'ToBankAccountID',
          type: 'STRING',
          isNullable: true,
          description: 'The ID of the destination bank account',
        },
        {
          name: 'CreatedAt',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The creation date of the bank transfer',
        },
        {
          name: 'UpdatedAt',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The last update date of the bank transfer',
        },
      ],
    },
    {
      tableName: 'payments',
      description: 'Xero payments',
      columns: [
        {
          name: 'Id',
          type: 'STRING',
          isNullable: true,
          description: 'The ID of the payment',
        },
        {
          name: 'Date',
          type: 'DATE',
          isNullable: true,
          description: 'The date of the payment',
        },
        {
          name: 'Amount',
          type: 'FLOAT',
          isNullable: true,
          description: 'The amount of the payment',
        },
        {
          name: 'IsAuthorized',
          type: 'BOOLEAN',
          isNullable: true,
          description: 'Whether the payment is authorized',
        },
        {
          name: 'IsDeleted',
          type: 'BOOLEAN',
          isNullable: true,
          description: 'Whether the payment is deleted',
        },
        {
          name: 'Reference',
          type: 'STRING',
          isNullable: true,
          description: 'The reference for the payment',
        },
        {
          name: 'IsReconciled',
          type: 'BOOLEAN',
          isNullable: true,
          description: 'Whether the payment is reconciled',
        },
        {
          name: 'IsAccountsPayablePayment',
          type: 'BOOLEAN',
          isNullable: true,
          description: 'Whether this is an accounts payable payment',
        },
        {
          name: 'IsAccountsReceivablePayment',
          type: 'BOOLEAN',
          isNullable: true,
          description: 'Whether this is an accounts receivable payment',
        },
        {
          name: 'IsCreditPayment',
          type: 'BOOLEAN',
          isNullable: true,
          description: 'Whether this is a credit payment',
        },
        {
          name: 'IsOverpaymentPayment',
          type: 'BOOLEAN',
          isNullable: true,
          description: 'Whether this is an overpayment',
        },
        {
          name: 'IsPrepaymentPayment',
          type: 'BOOLEAN',
          isNullable: true,
          description: 'Whether this is a prepayment',
        },
        {
          name: 'AccountId',
          type: 'STRING',
          isNullable: true,
          description: 'The ID of the associated account',
        },
        {
          name: 'InvoiceId',
          type: 'STRING',
          isNullable: true,
          description: 'The ID of the associated invoice',
        },
        {
          name: 'CreatedAt',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The creation date of the payment',
        },
        {
          name: 'UpdatedAt',
          type: 'TIMESTAMP',
          isNullable: true,
          description: 'The last update date of the payment',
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
      case 'invoices': {
        return invoices;
      }
      case 'bank_transactions': {
        return bankTransactions;
      }
      case 'bank_transfers': {
        return bankTransfers;
      }
      case 'payments': {
        return payments;
      }
    }
    throw new Error(
      `No transform template found for target table ${targetTableName}`
    );
  },
  sourceIdColumn: (sourceTableName: string) => {
    switch (sourceTableName) {
      case 'users': {
        return 'UserID';
      }
      case 'contacts': {
        return 'ContactID';
      }
      case 'invoices': {
        return 'InvoiceID';
      }
      case 'bank_transactions': {
        return 'BankTransactionID';
      }
      case 'bank_transfers': {
        return 'BankTransferID';
      }
      case 'payments': {
        return 'PaymentID';
      }
    }
    throw new Error(
      `No source ID column found for source table ${sourceTableName}`
    );
  },
};
