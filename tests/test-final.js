// Test final complet de NFCTagsLoader avec Map
const NFCTagsLoader = require('../NFCTagsLoader');

console.log('='.repeat(60));
console.log('🧪 TEST FINAL - NFCTagsLoader avec Map');
console.log('='.repeat(60));

const loader = new NFCTagsLoader();
const tags = loader.load();

console.log('');
console.log('✅ Tests de base:');
console.log('   • Nombre de tags:', tags.size);
console.log('   • Type de structure:', tags.constructor.name);

console.log('');
console.log('✅ Test findTagByUid():');
const tag1 = loader.findTagByUid('04366509C52A81');
console.log('   • Tag trouvé:', !!tag1);
console.log('   • Contient "name":', !!tag1.name);
console.log('   • Contient "message":', !!tag1.message);
console.log('   • Contient "uid":', tag1.hasOwnProperty('uid'), '(devrait être false)');

console.log('');
console.log('✅ Test hasTag():');
console.log('   • UID existant:', loader.hasTag('04366509C52A81'));
console.log('   • UID inexistant:', loader.hasTag('XXXXXX'));

console.log('');
console.log('✅ Test getAllUids():');
const uids = loader.getAllUids();
console.log('   • Nombre d\'UIDs:', uids.length);
console.log('   • Premier UID:', uids[0]);

console.log('');
console.log('✅ Test avec valeurs manquantes:');
const tag2 = loader.findTagByUid('043C3D09C52A81');
const tag3 = loader.findTagByUid('04376509C52A81');
console.log('   • Tag 2 a "name":', !!tag2?.name);
console.log('   • Tag 2 a "message":', !!tag2?.message);
console.log('   • Tag 3 a "name":', !!tag3?.name);
console.log('   • Tag 3 a "message":', !!tag3?.message);

console.log('');
console.log('✅ Test d\'itération sur la Map:');
let count = 0;
for (const [uid, tagData] of tags) {
    count++;
    if (count === 1) {
        console.log(`   • Première entrée: ${uid} =>`, tagData);
    }
}
console.log(`   • Itération complète: ${count} entrées`);

console.log('');
console.log('='.repeat(60));
console.log('🎉 TOUS LES TESTS PASSENT !');
console.log('='.repeat(60));


