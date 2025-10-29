const NFCTagsLoader = require('./NFCTagsLoader');
const NFCReader = require('./NFCReader');
const MQTTClient = require('./MQTTClient');

const quit = async () => {
    await nfcReader.stop();
    await mqttClient.stop();
    process.exit(0);
}

// Gestion des signaux d'arrêt
process.on('SIGINT', () => {
    quit();
});

process.on('SIGTERM', () => {
    quit();
});

// Vérification de la plateforme
const platform = process.platform;
console.log(`🖥️  Plateforme détectée: ${platform}`);

if (platform !== 'win32' && platform !== 'linux') {
    console.error('❌ Plateforme non supportée. Ce programme fonctionne uniquement sur Windows et Linux.');
    process.exit(1);
}

console.log('🚀 Démarrage de l\'application');
console.log('📌 Appuyez sur Ctrl+C pour arrêter');
console.log('─'.repeat(50));

// Charger les UID des tags depuis le fichier CSV
const tagsLoader = new NFCTagsLoader();
const tags = tagsLoader.load();
console.log(tags);

// Récupérer l'instance unique du client MQTT et la démarrer
const mqttClient = MQTTClient.getInstance();
mqttClient.start();

// Créer et démarrer le lecteur NFC (qui utilisera le même singleton MQTT)
const nfcReader = new NFCReader(tags);
nfcReader.start();