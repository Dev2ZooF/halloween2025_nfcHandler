// Exemple d'intégration de NFCTagsLoader dans l'application
const NFCTagsLoader = require('../NFCTagsLoader');

console.log('🚀 Démarrage de l\'application avec chargement des tags NFC\n');
console.log('─'.repeat(60));

// Charger les tags NFC au démarrage de l'application
const tagsLoader = new NFCTagsLoader();
const tags = tagsLoader.load();

console.log('\n📋 Liste des tags disponibles:');
let index = 1;
for (const [uid, tagData] of tags) {
    console.log(`\n${index}. Tag UID: ${uid}`);
    if (tagData.name) {
        console.log(`   👤 Nom: ${tagData.name}`);
    }
    if (tagData.message) {
        console.log(`   💬 Message: ${tagData.message}`);
    }
    index++;
}

console.log('\n─'.repeat(60));
console.log('\n🔍 Exemple de recherche par UID:');

// Simuler la détection d'une carte NFC
const detectedUID = '043C3D09C52A81';
console.log(`📥 Carte détectée avec UID: ${detectedUID}`);

const foundTag = tagsLoader.findTagByUid(detectedUID);

if (foundTag) {
    console.log('✅ Tag reconnu !');
    console.log(`   Données: ${JSON.stringify(foundTag, null, 2)}`);
    
    // Ici vous pouvez utiliser les données du tag
    if (foundTag.name) {
        console.log(`   👤 Nom: "${foundTag.name}"`);
    }
    if (foundTag.message) {
        console.log(`   📢 Message à publier: "${foundTag.message}"`);
    }
} else {
    console.log('❌ Tag inconnu');
}

console.log('\n─'.repeat(60));
console.log('\n🔍 Exemple de vérification rapide:');

// Méthode rapide pour vérifier si un UID existe
const testUid = '04366509C52A81';
if (tagsLoader.hasTag(testUid)) {
    console.log(`✅ L'UID ${testUid} est dans la base`);
    const tagInfo = tagsLoader.findTagByUid(testUid);
    console.log(`   👤 ${tagInfo.name || 'Nom inconnu'}`);
} else {
    console.log(`❌ L'UID ${testUid} n'est pas dans la base`);
}

console.log('\n─'.repeat(60));
console.log('✨ Exemple terminé !');
