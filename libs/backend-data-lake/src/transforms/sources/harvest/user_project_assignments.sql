SELECT
  id as Id,
  user.id as UserId,
  project.id as ProjectId,
  is_active as IsActive,
  is_project_manager as IsProjectManager,
  use_default_rates as UseDefaultRates,
  hourly_rate as HourlyRate,
  budget as Budget,
  created_at as CreatedAt,
  updated_at as UpdatedAt
  FROM {{user_assignments}}
