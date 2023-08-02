interface NotionResponse {
  type: string;
  column_name: string;
  value: string;
}

const getValue = (object: {
  [x: string]: any;
  title: { plain_text: any }[];
  number: any;
  formula: any;
  checkbox: any;
  rich_text: { plain_text: any }[];
  select: { name: any };
  status: { name: any };
  date: { start: any };
  url: any;
  email: any;
  phone_number: any;
  created_time: any;
  created_by: { id: any };
  last_edited_time: any;
}) => {
  // Each type has a different structure for data
  // To access the plain values, we have to check
  // per Notion type
  if (object.type === 'title') {
    return object.title[0].plain_text;
  }
  if (object.type === 'number') {
    return object.number;
  }
  if (object.type === 'formula') {
    const { type } = object.formula;
    return object.formula[type];
  }
  if (object.type === 'checkbox') {
    return object.checkbox;
  }
  if (object.type === 'rich_text') {
    return object.rich_text[0].plain_text;
  }
  if (object.type === 'select') {
    return object.select.name;
  }
  if (object.type === 'status') {
    return object.status.name;
  }
  if (object.type === 'date') {
    return object.date.start;
  }
  if (object.type === 'url') {
    return object.url;
  }
  if (object.type === 'email') {
    return object.email;
  }
  if (object.type === 'phone_number') {
    return object.phone_number;
  }
  if (object.type === 'created_time') {
    return object.created_time;
  }
  if (object.type === 'created_by') {
    return object.created_by.id;
  }
  if (object.type === 'last_edited_time') {
    return object.last_edited_time;
  }
  throw new Error('Unknown or Unsupported Notion type');
};

export function filterNotionQuery(
  source: string | undefined
): Array<Array<NotionResponse>> {
  if (source === '' || typeof source === 'undefined')
    throw new Error('No response found');

  // unsupported types: multi_select, rollup, relation, people, files and media, unique_id
  const pageTable = new Array<Array<NotionResponse>>();

  for (const page of JSON.parse(source!)) {
    const pageRow = [];
    for (const property in page.properties) {
      if (property) {
        pageRow.push({
          type: page.properties[property].type,
          column_name: property,
          value: getValue(page.properties[property]),
        });
      }
    }
    pageTable.push(pageRow);
  }
  return pageTable;
}
