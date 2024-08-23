const fs = require('fs');
const path = require('path');

// Function to process each file
const processFile = (filePath) => {
  fs.readFile(filePath, 'utf8', (err, data) => {
    if (err) {
      console.error(`Error reading file ${filePath}:`, err);
      return;
    }

    // Replace the unwanted strings
    let updatedData = data
      .replace(/Object\s/g, '')
      .replace(/Array\s/g, '')
      .replace(/\\/g, '');

    // Add the import statement at the top
    const importStatement = `import { expect, describe, it } from 'vitest';\n`;
    if (!updatedData.includes(importStatement)) {
      updatedData = importStatement + updatedData;
    }

    // Write the updated content back to the file
    fs.writeFile(filePath, updatedData, 'utf8', (err) => {
      if (err) {
        console.error(`Error writing file ${filePath}:`, err);
      } else {
        console.log(`Processed file: ${filePath}`);
      }
    });
  });
};

// Function to recursively process all .spec.ts files in a directory
const processDirectory = (dirPath) => {
  fs.readdir(dirPath, (err, files) => {
    if (err) {
      console.error(`Error reading directory ${dirPath}:`, err);
      return;
    }

    files.forEach((file) => {
      const filePath = path.join(dirPath, file);

      fs.stat(filePath, (err, stats) => {
        if (err) {
          console.error(`Error stating file ${filePath}:`, err);
          return;
        }

        if (stats.isDirectory()) {
          // Recursively process subdirectories
          processDirectory(filePath);
        } else if (stats.isFile() && file.endsWith('.spec.ts')) {
          // Process .spec.ts files
          processFile(filePath);
        }
      });
    });
  });
};

// Start processing from the current directory
const startDir = process.cwd();
processDirectory(startDir);
