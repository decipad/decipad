SELECT
  id as Id,
  client_id as ClientId,
  name as Name,
  code as Code,
  is_active as IsActive,
  is_billable as IsBillable,
  is_fixed_fee as IsFixedFee,
  bill_by as BillBy,
  hourly_rate as HourlyRate,
  budget_hours as BudgetHours,
  budget_by as BudgetBy,
  budget_cost as BudgetCost,
  fee as Fee,
  starts_at as StartsAt,
  ends_at as EndsAt,
  created_at as CreatedAt,
  updated_at as UpdatedAt
  FROM {{projects}}
