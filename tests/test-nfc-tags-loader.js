// Test de la classe NFCTagsLoader
const NFCTagsLoader = require('../NFCTagsLoader');

console.log('📚 Test du chargeur de tags NFC\n');
console.log('─'.repeat(60));

// Créer une instance du loader
const loader = new NFCTagsLoader();

// Charger les tags depuis le fichier CSV
const tags = loader.load();

console.log('\n📊 Résultat du chargement (Map):');
console.log(`   Nombre de tags: ${tags.size}`);
console.log('\n   Contenu de la Map:');

// Afficher chaque entrée de la Map
for (const [uid, tagData] of tags) {
    console.log(`   • Clé: "${uid}"`);
    console.log(`     Valeur: ${JSON.stringify(tagData)}`);
}

console.log('\n─'.repeat(60));
console.log(`\n🔍 Recherche d'un tag spécifique par UID...`);

// Test de recherche par UID
const testUid = '04366509C52A81';
const foundTag = loader.findTagByUid(testUid);

if (foundTag) {
    console.log(`✅ Tag trouvé pour l'UID "${testUid}":`);
    console.log(JSON.stringify(foundTag, null, 2));
} else {
    console.log(`❌ Aucun tag trouvé pour l'UID "${testUid}"`);
}

console.log('\n─'.repeat(60));
console.log(`\n🔍 Test de vérification d'existence...`);

const uidToCheck = '043C3D09C52A81';
const exists = loader.hasTag(uidToCheck);
console.log(`   L'UID "${uidToCheck}" existe: ${exists ? '✅ Oui' : '❌ Non'}`);

console.log('\n─'.repeat(60));
console.log(`\n📋 Liste de tous les UIDs:`)
const allUids = loader.getAllUids();
allUids.forEach((uid, index) => {
    console.log(`   ${index + 1}. ${uid}`);
});

console.log('\n─'.repeat(60));
console.log('✨ Test terminé !');
