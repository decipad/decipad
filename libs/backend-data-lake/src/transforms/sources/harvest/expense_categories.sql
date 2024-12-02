SELECT
  CAST(id AS STRING) as Id,
  name as Name,
  is_active as IsActive,
  unit_name as UnitName,
  unit_price as UnitPrice,
FROM {{expense_categories}}
