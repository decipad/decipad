SELECT
  UserID as Id,
  {{{temporal_fields}}},
  FirstName,
  LastName,
  EmailAddress as Email,
  JSON_ARRAY([OrganisationRole]) as Roles
  null as CreatedAt
  UpdateDateUTC as UpdatedAt
  FROM {{users}}
