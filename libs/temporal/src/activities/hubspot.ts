export async function retrieveDataFromHubSpot(details: any): Promise<any> {
  console.log('Retrieving data from HubSpot: ', details);

  return Promise.resolve({ hello: 'World' });
}
