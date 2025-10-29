// Configuration de l'application
module.exports = {
    // Configuration MQTT
    mqtt: {
        brokerUrl: 'mqtt://localhost:1883',         // URL du broker MQTT
        options: {
            protocolVersion: 5,                     // MQTT 5.0 pour Message Expiry
            clientId: 'nfc-reader',
            clean: true,                            // Session propre à chaque connexion
            reconnectPeriod: 1000,                  // Reconnexion automatique après 1s
        },
        messageExpiry: 3,                           // Durée de vie du message en secondes
        qos: 1,                                     // Quality of Service (0, 1, ou 2)
    },
};

