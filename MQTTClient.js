const mqtt = require("mqtt");
const config = require("./config");

class MQTTClient {
  constructor() {
    // Empêcher l'instanciation multiple
    if (MQTTClient.instance) {
      return MQTTClient.instance;
    }

    this.client = null;
    this.connected = false;

    // Stocker l'instance unique
    MQTTClient.instance = this;
  }

  // Méthode statique pour obtenir l'instance unique
  static getInstance() {
    if (!MQTTClient.instance) {
      MQTTClient.instance = new MQTTClient();
    }
    return MQTTClient.instance;
  }

  // Initialise la connexion MQTT
  init() {
    console.log("🔌 Connexion au broker MQTT...");
    console.log(`   URL: ${config.mqtt.brokerUrl}`);
    console.log(`   Topic: ${config.mqtt.topic}`);
    console.log(`   Expiration: ${config.mqtt.messageExpiry}s`);

    this.client = mqtt.connect(config.mqtt.brokerUrl, config.mqtt.options);

    // Timeout de connexion initial
    const connectionTimeout = setTimeout(() => {
      if (!this.connected) {
        console.error("\n❌ Échec de connexion au serveur MQTT");
        console.error(
          "⚠️  Veuillez vérifier le paramétrage de connexion au serveur MQTT"
        );
        console.error(`   URL configurée: ${config.mqtt.brokerUrl}`);
        console.error("\n🛑 Arrêt du programme");
        process.exit(1);
      }
    }, 5000); // Timeout de 5 secondes

    this.client.on("connect", () => {
      clearTimeout(connectionTimeout);
      this.connected = true;
      console.log("✅ Connecté au broker MQTT");
    });

    this.client.on("error", (err) => {
      console.error("❌ Erreur MQTT:", err.message);
      this.connected = false;
    });

    this.client.on("close", () => {
      this.connected = false;
      console.log("🔌 Connexion MQTT fermée");
    });

    this.client.on("reconnect", () => {
      console.log("🔄 Reconnexion MQTT...");
    });
  }

  // Publie un message MQTT avec expiration
  publish(uid, tagInfos) {
    if (!this.connected) {
      return;
    }

    const { type, ...infos } = tagInfos;

    const payload = JSON.stringify({
      uid: uid,
      timestamp: Date.now(),
      date: new Date().toISOString(),
      ...infos,
    });

    const topic = `minitel/${type}`;

    this.client.publish(
      topic,
      payload,
      {
        qos: config.mqtt.qos,
        properties: {
          messageExpiryInterval: config.mqtt.messageExpiry,
        },
      },
      (err) => {
        if (err) {
          console.error("❌ Erreur publication MQTT:", err.message);
        } else {
          console.log(
            `📤 Message MQTT publié dans ${topic} (expire dans ${config.mqtt.messageExpiry}s)`
          );
        }
      }
    );
  }

  // Vérifie si le client est connecté
  isConnected() {
    return this.connected;
  }

  // Ferme proprement la connexion MQTT
  close(callback) {
    if (!this.client) {
      if (callback) callback();
      return;
    }

    console.log("🔌 Fermeture MQTT...");
    this.client.end(false, () => {
      console.log("✅ MQTT fermé");
      if (callback) callback();
    });
  }

  start() {
    console.log("🚀 Démarrage du client MQTT");
    this.init();
  }

  stop() {
    return new Promise((resolve) => {
      console.log("\n🛑 Arrêt du client MQTT...");
      this.close(() => {
        resolve();
      });
    });
  }
}

module.exports = MQTTClient;
