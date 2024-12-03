SELECT
  CAST(JSON_VALUE(line_items.id) AS STRING) as Id,
  {{{temporal_fields}}}
  CAST(id AS STRING) as InvoiceId,
  CAST(JSON_VALUE(line_items.project.id) AS STRING) as ProjectId,
  JSON_VALUE(line_items.kind.name) as Kind,
  JSON_VALUE(line_items.description) as Description,
  JSON_VALUE(line_items.quantity) as Quantity,
  JSON_VALUE(line_items.unit_price) as UnitPrice,
  JSON_VALUE(line_items.amount) as Amount
FROM {{invoices}}, UNNEST(JSON_QUERY_ARRAY(line_items)) as line_items
