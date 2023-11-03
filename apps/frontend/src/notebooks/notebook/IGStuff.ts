import { importFromJSONAndCoercions } from '@decipad/import';
/* eslint-disable guard-for-in */
export const useStocks = () => {
  const search = async (searchText: string) => {
    const res = await fetch(
      `https://www.alphavantage.co/query?function=SYMBOL_SEARCH&keywords=${searchText}&apikey=FE38VNZG9JYSR0Y2`
    );
    const data = await res.json();
    console.log('data', data);
  };

  const getStock = async (symbol: string) => {
    const res = await fetch(
      `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=FE38VNZG9JYSR0Y2`
    );
    const data = (await res.json())['Global Quote'];
    const results = {};
    for (const key in data) {
      results[key.split('. ')[1]] = data[key];
    }
    const result = importFromJSONAndCoercions(JSON.stringify(results), []);
    console.log('results', results);
    return result;
  };
  window.search = search;
  window.getStock = getStock;
};
