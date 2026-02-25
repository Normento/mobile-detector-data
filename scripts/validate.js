#!/usr/bin/env node

/**
 * Validation script for operators.json
 * Ensures data structure integrity and consistency
 */

const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, '..', 'operators.json');

function validateJSON() {
  console.log('🔍 Validating operators.json...\n');

  // Read and parse JSON
  let data;
  try {
    const content = fs.readFileSync(dataPath, 'utf8');
    data = JSON.parse(content);
  } catch (error) {
    console.error('❌ Error reading/parsing JSON:', error.message);
    process.exit(1);
  }

  // Validate structure
  const errors = [];
  const warnings = [];

  // Check required top-level fields
  if (!data.version) errors.push('Missing: version');
  if (!data.countries) errors.push('Missing: countries');
  if (!data.lastUpdated) warnings.push('Missing: lastUpdated');

  // Validate each country
  if (data.countries) {
    Object.entries(data.countries).forEach(([countryCode, country]) => {
      // Required fields
      if (!country.countryCode) errors.push(`${countryCode}: Missing countryCode`);
      if (!country.isoCode) errors.push(`${countryCode}: Missing isoCode`);
      if (!country.operators) errors.push(`${countryCode}: Missing operators`);
      if (!country.format) errors.push(`${countryCode}: Missing format`);
      if (!country.format.mobile) errors.push(`${countryCode}: Missing format.mobile`);

      // Validate operators
      if (country.operators) {
        Object.entries(country.operators).forEach(([operatorName, operator]) => {
          if (!operator.prefixes || !Array.isArray(operator.prefixes)) {
            errors.push(`${countryCode}/${operatorName}: Missing or invalid prefixes array`);
          } else if (operator.prefixes.length === 0) {
            warnings.push(`${countryCode}/${operatorName}: Empty prefixes array`);
          }

          // Check for duplicate prefixes
          const duplicates = operator.prefixes.filter((p, i) => operator.prefixes.indexOf(p) !== i);
          if (duplicates.length > 0) {
            errors.push(`${countryCode}/${operatorName}: Duplicate prefixes: ${duplicates.join(', ')}`);
          }
        });
      }

      // Validate format
      if (country.format && country.format.mobile) {
        const mobile = country.format.mobile;
        if (!mobile.requiredPrefix) warnings.push(`${countryCode}: Missing format.mobile.requiredPrefix`);
        if (!mobile.minLength) warnings.push(`${countryCode}: Missing format.mobile.minLength`);
        if (!mobile.maxLength) warnings.push(`${countryCode}: Missing format.mobile.maxLength`);
      }
    });
  }

  // Report results
  if (errors.length > 0) {
    console.error('❌ Validation Errors:');
    errors.forEach(err => console.error(`   - ${err}`));
    process.exit(1);
  }

  if (warnings.length > 0) {
    console.warn('⚠️  Warnings:');
    warnings.forEach(warn => console.warn(`   - ${warn}`));
  }

  // Count statistics
  const countryCount = Object.keys(data.countries || {}).length;
  let operatorCount = 0;
  let prefixCount = 0;

  Object.values(data.countries || {}).forEach(country => {
    if (country.operators) {
      Object.values(country.operators).forEach(operator => {
        operatorCount++;
        prefixCount += (operator.prefixes || []).length;
      });
    }
  });

  console.log('✅ Validation passed!\n');
  console.log('📊 Statistics:');
  console.log(`   - Countries: ${countryCount}`);
  console.log(`   - Operators: ${operatorCount}`);
  console.log(`   - Total prefixes: ${prefixCount}`);
  console.log(`   - Version: ${data.version || 'N/A'}`);
}

validateJSON();
