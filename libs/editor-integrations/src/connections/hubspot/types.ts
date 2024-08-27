export type HubspotCategory =
  | 'default'
  | 'lists'
  | 'analytics'
  | 'commerce'
  | 'engagements';

export interface HubspotObject {
  id: string;
  name: string;
}

export const hubspotObjectList = {
  default: [
    {
      id: 'companies',
      name: 'Companies',
    },
    {
      id: 'contacts',
      name: 'Contacts',
    },
    {
      id: 'deals',
      name: 'Deals',
    },
    { id: 'goals', name: 'Goals' },
    {
      id: 'owners',
      name: 'Owners',
    },
    { id: 'tickets', name: 'Tickets' },
  ],
  lists: [
    { id: 'companyList', name: 'Company List' },
    { id: 'contactList', name: 'Contact List' },
  ],
  analytics: [],
  commerce: [],
  engagements: [],
};
