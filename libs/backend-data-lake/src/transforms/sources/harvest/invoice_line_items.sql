SELECT
  line_items.id as Id,
  id as InvoiceId,
  line_items.project.id as ProjectId,
  line_items.kind.name as Kind,
  line_items.description as Description,
  line_items.quantity as Quantity,
  line_items.unit_price as UnitPrice,
  line_items.amount as Amount,
FROM {{invoices}}
