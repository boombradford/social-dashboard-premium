const fs = require('fs');
const rawData = fs.readFileSync('temp_data.json', 'utf8');
const data = JSON.parse(rawData);
// Generate JS source code string for mockData
const elements = data.map(row => JSON.stringify(row));
const arrayString = `[\n    ${elements.join(',\n    ')}\n]`;
const dataTsSource = fs.readFileSync('src/data.ts', 'utf8');
const regex = /export const mockData = \[\s*\{.*\}\s*\]\.map\(generateDataRow\);/s;
// We need to match exactly how the array is defined in src/data.ts
const replacement = `export const mockData = ${arrayString}.map(generateDataRow);`;
const newSource = dataTsSource.replace(
    /export const mockData = \[\s*\{[\s\S]*?\}\s*\]\.map\(generateDataRow\);/m,
    replacement
);
fs.writeFileSync('src/data.ts', newSource);
console.log('src/data.ts updated!');
