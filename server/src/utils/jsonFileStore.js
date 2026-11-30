import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Keep JSON files in the server/data folder, regardless of the process start directory.
const currentFilePath = fileURLToPath(import.meta.url);
const currentFolderPath = path.dirname(currentFilePath);
const dataFolderPath = path.resolve(currentFolderPath, '../../data');

export async function readJsonFile(fileName) {
  const fullFilePath = path.join(dataFolderPath, fileName);
  const fileContents = await fs.readFile(fullFilePath, 'utf8');
  return JSON.parse(fileContents);
}

export async function writeJsonFile(fileName, data) {
  const fullFilePath = path.join(dataFolderPath, fileName);
  const formattedJson = JSON.stringify(data, null, 2);
  await fs.writeFile(fullFilePath, `${formattedJson}\n`, 'utf8');
}