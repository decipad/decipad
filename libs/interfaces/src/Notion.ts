export type NotionPropertyType =
  | 'checkbox'
  | 'created_by'
  | 'created_time'
  | 'date'
  | 'email'
  | 'files'
  | 'formula'
  | 'last_edited_by'
  | 'last_edited_time'
  | 'multi_select'
  | 'number'
  | 'people'
  | 'phone_number'
  | 'relation'
  | 'rich_text'
  | 'rollup'
  | 'select'
  | 'status'
  | 'title'
  | 'url';

type NumberFormat =
  | 'argentine_peso'
  | 'baht'
  | 'australian_dollar'
  | 'canadian_dollar'
  | 'chilean_peso'
  | 'colombian_peso'
  | 'danish_krone'
  | 'dirham'
  | 'dollar'
  | 'euro'
  | 'forint'
  | 'franc'
  | 'hong_kong_dollar'
  | 'koruna'
  | 'krona'
  | 'leu'
  | 'lira'
  | 'mexican_peso'
  | 'new_taiwan_dollar'
  | 'new_zealand_dollar'
  | 'norwegian_krone'
  | 'number'
  | 'number_with_commas'
  | 'percent'
  | 'philippine_peso'
  | 'pound'
  | 'peruvian_sol'
  | 'rand'
  | 'real'
  | 'ringgit'
  | 'riyal'
  | 'ruble'
  | 'rupee'
  | 'rupiah'
  | 'shekel'
  | 'singapore_dollar'
  | 'uruguayan_peso'
  | 'yen,'
  | 'yuan'
  | 'won'
  | 'zloty';

type RollupValues =
  | 'average'
  | 'checked'
  | 'count_per_group'
  | 'count'
  | 'count_values'
  | 'date_range'
  | 'earliest_date'
  | 'empty'
  | 'latest_date'
  | 'max'
  | 'median'
  | 'min'
  | 'not_empty'
  | 'percent_checked'
  | 'percent_empty'
  | 'percent_not_empty'
  | 'percent_per_group'
  | 'percent_unchecked'
  | 'range'
  | 'unchecked'
  | 'unique'
  | 'show_original'
  | 'show_unique'
  | 'sum';

type Colors =
  | 'blue'
  | 'brown'
  | 'default'
  | 'gray'
  | 'green'
  | 'orange'
  | 'pink'
  | 'purple'
  | 'red'
  | 'yellow';

type EmptyObject = Record<string, never>;

type BaseProperty = {
  id: string;
  name: string;
};

type Checkbox = {
  type: 'checkbox';
  checkbox: EmptyObject;
};

type CreatedBy = {
  type: 'created_by';
  created_by: EmptyObject;
};

type CreatedTime = {
  type: 'created_time';
  created_time: EmptyObject;
};

type Date = {
  type: 'date';
  date: EmptyObject;
};

type Email = {
  type: 'email';
  email: EmptyObject;
};

type Files = {
  type: 'files';
  files: EmptyObject;
};

type Formula = {
  type: 'formula';
  formula: {
    expression: string;
  };
};

type LastEditedBy = {
  type: 'last_edited_by';
  last_edited_by: EmptyObject;
};

type LastEditedTime = {
  type: 'last_edited_time';
  last_edited_time: EmptyObject;
};

type MultiSelect = {
  type: 'multi_select';
  multi_select: {
    options: Array<{ id: string; name: string; color: string }>;
  };
};

type NotionNumber = {
  type: 'number';
  number: {
    format: NumberFormat;
  };
};

type People = {
  type: 'people';
  people: EmptyObject;
};

type PhoneNumber = {
  type: 'phone_number';
  phone_number: EmptyObject;
};

type Relation = {
  type: 'relation';
  relation: {
    database_id: string;
    synced_property_id: string;
    synced_property_name: string;
  };
};

type RichText = {
  type: 'rich_text';
  rich_text: EmptyObject;
};

type Rollup = {
  type: 'rollup';
  rollup: {
    function: RollupValues;
    relation_property_id: string;
    relation_property_name: string;
    rollup_property_id: string;
    rollup_property_name: string;
  };
};

type Select = {
  type: 'select';
  select: {
    options: Array<{ id: string; name: string; color: Colors }>;
  };
};

type Status = {
  type: 'status';
  status: {
    options: Array<{ id: string; name: string; color: Colors }>;
    groups: Array<{
      id: string;
      name: string;
      color: Colors;
      options_ids: Array<string>;
    }>;
  };
};

type Title = {
  type: 'title';
  title: EmptyObject;
};

type Url = {
  type: 'url';
  url: EmptyObject;
};

type BareDatabaseProperty =
  | Checkbox
  | CreatedBy
  | CreatedTime
  | Date
  | Email
  | Files
  | Formula
  | LastEditedBy
  | LastEditedTime
  | MultiSelect
  | NotionNumber
  | People
  | PhoneNumber
  | Relation
  | RichText
  | Rollup
  | Select
  | Status
  | Title
  | Url;

export type Property = BaseProperty & BareDatabaseProperty;

export type NotionPropertyObject = {
  id: string;
  name: string;
  type: NotionPropertyType;
};

export type NotionRichText = unknown;

export type NotionUser = {
  object: 'user';
  id: string;
};

export type ReadCapabilitiesDatabaseSearch = {
  created_time: string;
  created_by: NotionUser;
  last_edited_time: string;
  last_edited_by: NotionUser;
  title: Array<NotionRichText>;
  description: Array<NotionRichText>;

  icon: unknown;
  cover: unknown;
  parent: unknown;

  url: string;
  archived: boolean;
  is_inline: boolean;
  public_url: string;
};

export type AnyDatabaseSearch = {
  object: 'database';
  id: string;
  properties: Record<string, Property>;
};

export type DatabaseSearch = ReadCapabilitiesDatabaseSearch & AnyDatabaseSearch;
