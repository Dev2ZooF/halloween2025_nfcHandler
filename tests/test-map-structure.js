// Test de la structure Map avec valeurs manquantes
const NFCTagsLoader = require('../NFCTagsLoader');
const fs = require('fs');

console.log('📚 Test de la structure Map avec valeurs manquantes\n');
console.log('─'.repeat(60));

// Créer un fichier CSV temporaire avec valeurs manquantes
const testCsvContent = `uid;name;message
"04366509C52A81";"Marty McFly";"message a"
"043C3D09C52A81";;"message b"
"04376509C52A81";"George McFly";`;

fs.writeFileSync('nfcTags-test-map.csv', testCsvContent);

// Charger avec le fichier de test
const loader = new NFCTagsLoader();
loader.csvFilePath = './nfcTags-test-map.csv';
const tags = loader.load();

console.log('\n📊 Résultat attendu:');
console.log('   Map {');
console.log('     "04366509C52A81" => { "name": "Marty McFly", "message": "message a" },');
console.log('     "043C3D09C52A81" => { "message": "message b" },');
console.log('     "04376509C52A81" => { "name": "George McFly" }');
console.log('   }');

console.log('\n📊 Résultat obtenu:');
console.log('   Map {');
for (const [uid, tagData] of tags) {
    const props = [];
    for (const [key, value] of Object.entries(tagData)) {
        props.push(`"${key}": "${value}"`);
    }
    console.log(`     "${uid}" => { ${props.join(', ')} },`);
}
console.log('   }');

console.log('\n─'.repeat(60));
console.log('\n✅ Vérifications:');

// Vérification 1
const tag1 = tags.get('04366509C52A81');
const check1 = tag1 && Object.keys(tag1).length === 2 && tag1.name && tag1.message;
console.log(`   • Tag 1 a 2 propriétés (name + message): ${check1 ? '✓' : '✗'}`);

// Vérification 2
const tag2 = tags.get('043C3D09C52A81');
const check2 = tag2 && Object.keys(tag2).length === 1 && tag2.message && !tag2.name;
console.log(`   • Tag 2 a 1 propriété (message seulement): ${check2 ? '✓' : '✗'}`);

// Vérification 3
const tag3 = tags.get('04376509C52A81');
const check3 = tag3 && Object.keys(tag3).length === 1 && tag3.name && !tag3.message;
console.log(`   • Tag 3 a 1 propriété (name seulement): ${check3 ? '✓' : '✗'}`);

// Vérification 4
const check4 = tags.size === 3;
console.log(`   • La Map contient exactement 3 entrées: ${check4 ? '✓' : '✗'}`);

// Vérification 5 - Aucun tag ne contient de propriété "uid"
let check5 = true;
for (const [, tagData] of tags) {
    if (tagData.hasOwnProperty('uid')) {
        check5 = false;
        break;
    }
}
console.log(`   • Aucun objet ne contient la propriété "uid": ${check5 ? '✓' : '✗'}`);

console.log('\n─'.repeat(60));

// Nettoyer
fs.unlinkSync('nfcTags-test-map.csv');
console.log('✨ Test terminé (fichier temporaire supprimé) !');


