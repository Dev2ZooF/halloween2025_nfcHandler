// Exemple d'utilisation du pattern Singleton avec MQTTClient
const MQTTClient = require('../MQTTClient');

console.log('📚 Démonstration du pattern Singleton MQTTClient\n');

// Première instanciation
console.log('1️⃣ Récupération de la première instance...');
const mqttClient1 = MQTTClient.getInstance();
console.log(`   Instance 1 créée : ${mqttClient1 !== null}`);

// Deuxième instanciation - retourne la MÊME instance
console.log('\n2️⃣ Récupération de la deuxième instance...');
const mqttClient2 = MQTTClient.getInstance();
console.log(`   Instance 2 créée : ${mqttClient2 !== null}`);

// Vérification que c'est bien la même instance
console.log('\n3️⃣ Vérification que c\'est la même instance...');
console.log(`   mqttClient1 === mqttClient2 : ${mqttClient1 === mqttClient2}`);
console.log('   ✅ Les deux variables pointent vers la MÊME instance !');

// Test avec new (fonctionne aussi)
console.log('\n4️⃣ Test avec "new MQTTClient()"...');
const mqttClient3 = new MQTTClient();
console.log(`   mqttClient1 === mqttClient3 : ${mqttClient1 === mqttClient3}`);
console.log('   ✅ Même avec "new", on obtient le singleton !');

// Modification de l'état partagé
console.log('\n5️⃣ Test de l\'état partagé...');
mqttClient1.connected = true;
console.log(`   mqttClient1.connected = true`);
console.log(`   mqttClient2.connected = ${mqttClient2.connected}`);
console.log(`   mqttClient3.connected = ${mqttClient3.connected}`);
console.log('   ✅ L\'état est partagé entre toutes les références !');

console.log('\n' + '─'.repeat(60));
console.log('✨ Le pattern Singleton garantit une instance unique');
console.log('   utilisée partout dans l\'application !');
console.log('─'.repeat(60));


