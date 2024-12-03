SELECT
  CAST(JSON_VALUE(line_items.id) as STRING) as Id,
  {{{temporal_fields}}}
  CAST(id AS STRING) as EstimateId,
  CAST(JSON_VALUE(line_items.project.id) as STRING) as ProjectId,
  JSON_VALUE(line_items.kind.name) as Kind,
  JSON_VALUE(line_items.description) as Description,
  JSON_VALUE(line_items.quantity) as Quantity,
  JSON_VALUE(line_items.unit_price) as UnitPrice,
  JSON_VALUE(line_items.amount) as Amount,
FROM {{estimates}}
