const fs = require('fs');
const convert = require('xml-js');
const protobuf = require('protobufjs');

console.log('=== TEST DE PERFORMANCE - TEMPS D\'EXÉCUTION ===\n');

// Charger le schéma Protobuf
const root = protobuf.loadSync('employee.proto');
const EmployeeList = root.lookupType('Employees');

// Créer un dataset plus volumineux pour des mesures précises
const employees = [];
for (let i = 1; i <= 1000; i++) {
  employees.push({
    id: i,
    name: `Employee_${i}`,
    salary: 20000 + (i * 100)
  });
}

const jsonObject = { employee: employees };

console.log(`Dataset: ${employees.length} employés`);
console.log(`Taille en mémoire: ~${JSON.stringify(jsonObject).length} caractères\n`);

// Options XML
const options = {
  compact: true,
  ignoreComment: true,
  spaces: 0
};

// =================== TESTS DE SÉRIALISATION ===================

console.log('--- TEMPS DE SÉRIALISATION ---');

// Test JSON
console.time('JSON stringify');
const jsonData = JSON.stringify(jsonObject);
console.timeEnd('JSON stringify');

// Test XML
console.time('XML conversion');
const xmlData = "<root>\n" + convert.json2xml(jsonObject, options) + "\n</root>";
console.timeEnd('XML conversion');

// Test Protobuf
console.time('Protobuf encode');
const message = EmployeeList.create(jsonObject);
const buffer = EmployeeList.encode(message).finish();
console.timeEnd('Protobuf encode');

// =================== TESTS DE DÉSÉRIALISATION ===================

console.log('\n--- TEMPS DE DÉSÉRIALISATION ---');

// Test JSON parsing
console.time('JSON parse');
const parsedJson = JSON.parse(jsonData);
console.timeEnd('JSON parse');

// Test XML parsing (conversion en objet)
console.time('XML parse');
const parsedXml = convert.xml2js(xmlData, options);
console.timeEnd('XML parse');

// Test Protobuf decode
console.time('Protobuf decode');
const decodedMessage = EmployeeList.decode(buffer);
const decodedObject = EmployeeList.toObject(decodedMessage);
console.timeEnd('Protobuf decode');

// =================== TAILLES FINALES ===================

console.log('\n--- TAILLES GÉNÉRÉES ---');
console.log(`JSON   : ${jsonData.length.toLocaleString()} caractères`);
console.log(`XML    : ${xmlData.length.toLocaleString()} caractères`);
console.log(`Protobuf: ${buffer.length.toLocaleString()} octets`);

// =================== RATIO DE COMPRESSION ===================

console.log('\n--- RATIOS DE COMPRESSION ---');
const jsonSize = jsonData.length;
const xmlSize = xmlData.length;
const protoSize = buffer.length;

console.log(`JSON vs Protobuf   : ${(jsonSize / protoSize).toFixed(1)}x plus lourd`);
console.log(`XML vs Protobuf    : ${(xmlSize / protoSize).toFixed(1)}x plus lourd`);
console.log(`XML vs JSON        : ${(xmlSize / jsonSize).toFixed(1)}x plus lourd`);

// =================== TEST AVEC MULTIPLES ITERATIONS ===================

console.log('\n--- PERFORMANCE AVEC RÉPÉTITIONS (100x) ---');

const iterations = 100;

// JSON - 100 itérations
console.time('JSON (100x serialize)');
for (let i = 0; i < iterations; i++) {
  JSON.stringify(jsonObject);
}
console.timeEnd('JSON (100x serialize)');

// Protobuf - 100 itérations
console.time('Protobuf (100x encode)');
for (let i = 0; i < iterations; i++) {
  const msg = EmployeeList.create(jsonObject);
  EmployeeList.encode(msg).finish();
}
console.timeEnd('Protobuf (100x encode)');

console.log('\n=== FIN DU TEST DE PERFORMANCE ===');
