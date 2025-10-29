// Script de test MQTT - Simule un abonné (ESP32)
const mqtt = require('mqtt');
const config = require('../config');

console.log('🧪 Test MQTT - Simulation abonné ESP32');
console.log('─'.repeat(50));
console.log(`Connexion au broker: ${config.mqtt.brokerUrl}`);
console.log(`Topic écouté: ${config.mqtt.topic}`);
console.log('─'.repeat(50));

const client = mqtt.connect(config.mqtt.brokerUrl, {
    protocolVersion: 5,
    clientId: 'test-subscriber-' + Math.random().toString(16).substr(2, 8)
});

client.on('connect', () => {
    console.log('✅ Connecté au broker MQTT');
    client.subscribe(config.mqtt.topic, { qos: 1 }, (err) => {
        if (err) {
            console.error('❌ Erreur abonnement:', err.message);
        } else {
            console.log(`📡 Abonné au topic: ${config.mqtt.topic}`);
            console.log('\n⏳ En attente de messages...\n');
        }
    });
});

client.on('message', (topic, message, packet) => {
    console.log('─'.repeat(50));
    console.log('📨 Message reçu !');
    console.log(`   Topic: ${topic}`);
    
    try {
        const data = JSON.parse(message.toString());
        console.log(`   UID: ${data.uid}`);
        console.log(`   Timestamp: ${data.timestamp}`);
        console.log(`   Date: ${data.date}`);
        
        // Afficher les propriétés MQTT 5.0 si disponibles
        if (packet.properties) {
            if (packet.properties.messageExpiryInterval !== undefined) {
                console.log(`   ⏱️  Expiration: ${packet.properties.messageExpiryInterval}s`);
            }
        }
        
        console.log('─'.repeat(50));
        console.log('\n⏳ En attente de messages...\n');
    } catch (err) {
        console.error('❌ Erreur parsing JSON:', err.message);
    }
});

client.on('error', (err) => {
    console.error('❌ Erreur MQTT:', err.message);
    console.log('\n💡 Assurez-vous que Mosquitto est démarré:');
    console.log('   Windows: net start mosquitto');
    console.log('   Linux: sudo systemctl start mosquitto');
    process.exit(1);
});

client.on('close', () => {
    console.log('🔌 Connexion fermée');
});

// Gestion arrêt propre
process.on('SIGINT', () => {
    console.log('\n\n🛑 Arrêt du test...');
    client.end(false, () => {
        console.log('✅ Déconnecté');
        process.exit(0);
    });
});


