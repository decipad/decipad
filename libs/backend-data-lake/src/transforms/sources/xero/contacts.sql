SELECT
  ContactID as Id,
  {{{temporal_fields}}},
  Name,
  FirstName,
  LastName,
  AccountNumber,
  (ContactStatus = 'ACTIVE') as IsActive,
  EmailAddress as Email,
  CompanyNumber,
  TaxNumber,
  isSupplier,
  isCustomer,
  null as CreatedAt
  UpdateDateUTC as UpdatedAt
  FROM {{contacts}}
