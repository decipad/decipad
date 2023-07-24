import { Client } from '@notionhq/client';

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
  switch (object.type) {
    case 'title': {
      return object.title[0].plain_text;
    }
    case 'number': {
      return object.number;
    }
    case 'formula': {
      return object.formula;
    }
    case 'checkbox': {
      return object.checkbox;
    }
    case 'rich_text': {
      return object.rich_text[0].plain_text;
    }
    case 'select': {
      return object.select.name;
    }
    case 'status': {
      return object.status.name;
    }
    case 'date': {
      return object.date.start;
    }
    case 'url': {
      return object.url;
    }
    case 'email': {
      return object.email;
    }
    case 'phone_number': {
      return object.phone_number;
    }
    case 'created_time': {
      return object.created_time;
    }
    case 'created_by': {
      return object.created_by.id;
    }
    case 'last_edited_time': {
      return object.last_edited_time;
    }
    default: {
      throw new Error('Unknown or Unsupported Notion type');
    }
  }
};

function getDatabaseResponse(url: string): Promise<any> {
  const notion = new Client({
    auth: process.env.REACT_APP_NOTION_TOKEN,
  });

  // The database ID comes from the 32-character ID between
  // the last slash and the first URL argument
  const databaseId = url.split('/').at(-1)!!.split('?').at(0);
  return notion.databases.query({
    database_id: `${databaseId}`,
  });
}

export async function getDatabase(
  url: string
): Promise<Array<Array<NotionResponse>>> {
  const response: any = (await getDatabaseResponse(url)).results;
  if (typeof response === 'undefined') throw new Error('No response found');

  // unsupported types: multi_select, rollup, relation, people, files and media, unique_id
  const pageTable = new Array<Array<NotionResponse>>();

  for (const page of response) {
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
