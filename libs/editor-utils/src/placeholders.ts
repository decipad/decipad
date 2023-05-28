const CLPlaceholders = [
  '60 km/h * Time',
  'Revenue - Cost',
  '10 minutes per kilometer in miles per hour',
  'Salary * 3 months',
  'sum(Budget.Costs)',
];

const codePlaceholders = [
  `// list names of 20 pokemons
const res = await fetch('https://pokeapi.co/api/v2/pokemon?limit=20');
const data = await res.json();
return data.results.map((pokemon) => pokemon.name);`,
  `// a fact about your birthyear
const year = "1985"
return await fetch(\`http://numbersapi.com/\${year}/year\`);
`,
  `// list all dogs
const res = await fetch('https://dog.ceo/api/breeds/list/all');
const data = await res.json();
const message = data.message;
const dogsNoSubsbreeds = Object.keys(message).map((breed) => {
  return {
    name: breed,
    hasBreeds: message[breed].lenght > 0
  }
}).filter((breed) => !breed.hasBreeds)
return dogsNoSubsbreeds;`,
];

export const placeholderForCalculationLine = () => {
  return CLPlaceholders[Math.floor(Math.random() * CLPlaceholders.length)];
};

export const codePlaceholder = () => {
  return codePlaceholders[Math.floor(Math.random() * codePlaceholders.length)];
};
