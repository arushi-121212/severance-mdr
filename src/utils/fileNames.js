// Non-descriptive Lumon file code names
const FILE_NAMES = [
  'Tumwater',
  'Cairns',
  'Dranesville',
  'Lexington',
  'Moonbeam',
  'Allentown',
  'Culpepper',
  'Siena',
  'Branson',
  'Cold Harbor',
  'Roswell',
  'Narvik',
  'Egan',
  'Aberdeen',
  'Coventry',
  'Bellingham',
  'Astoria',
  'Pacoima',
  'Labrador',
  'Myrtle',
];

export default FILE_NAMES;

export function getRandomFiles(count = 8) {
  const shuffled = [...FILE_NAMES].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}
