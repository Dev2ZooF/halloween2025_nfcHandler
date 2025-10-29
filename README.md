# 🎴 Lecteur NFC NTAG215

Programme Node.js pour lire les UID des cartes NTAG215 via un lecteur NFC uTrust 3700 F, avec gestion des tags CSV et intégration MQTT pour l'IoT.

Ce programme a été écrit à l'aide de Cursor.  
Il est le backend d'un accessoire utilisé pour une chasse aux trésors organisée à l'occasion d'Halloween 2025.  
Son rôle principal est d'envoyer, via MQTT, des messages qui seront ensuite affichés sur un minitel piloté via une carte ESP32 spéciale.


---

## ⚡ Démarrage rapide

### 1. Installation

```bash
# Cloner le projet
git clone <url-du-repo>
cd nfcHandler

# Installer les dépendances
npm install
```

### 2. Configuration

Éditer `config.js` pour configurer l'UID cible :

```javascript
nfc: {
    targetUID: '04366509C52A81',  // Remplacer par votre UID
}
```

### 3. Démarrage

```bash
# Démarrer Mosquitto (broker MQTT)
net start mosquitto          # Windows
sudo systemctl start mosquitto   # Linux

# Lancer l'application
npm start
```

Approchez une carte NTAG215 du lecteur !

---

## 📚 Documentation complète

**Consultez [DOCUMENTATION.md](./DOCUMENTATION.md) pour :**

- 📖 Guide d'installation détaillé
- 🏗️ Architecture et diagrammes
- ⚙️ Configuration avancée
- 🏷️ Gestion des tags NFC via CSV
- 📡 Intégration MQTT et ESP32
- 🔗 Pattern Singleton expliqué
- 🧪 Scripts de test
- 🔧 Dépannage complet

---

## ✨ Fonctionnalités principales

- ✅ Lecture des UID des cartes NTAG215
- ✅ Gestion des tags via fichier CSV (`nfcTags.csv`)
- ✅ Notifications MQTT pour intégration IoT (ESP32, etc.)
- ✅ Messages avec expiration (MQTT 5.0)
- ✅ Architecture modulaire et pattern Singleton
- ✅ Compatible Windows et Linux
- ✅ Interface console intuitive

---

## 📁 Structure du projet

```
nfcHandler/
├── index.js                    # Point d'entrée
├── NFCReader.js                # Gestion lecteur NFC
├── MQTTClient.js               # Gestion MQTT (Singleton)
├── NFCTagsLoader.js            # Gestion tags CSV
├── config.js                   # Configuration
├── nfcTags.csv                 # Base de données tags
├── tests/                      # Scripts de test
│   ├── test-nfc-tags-loader.js
│   ├── exemple-nfc-tags-loader.js
│   ├── test-mqtt.js
│   └── exemple-singleton.js
├── DOCUMENTATION.md            # Documentation complète
├── README.md                   # Ce fichier
└── package.json
```

---

## 🧪 Scripts disponibles

```bash
npm start               # Démarrer l'application
npm run test:mqtt       # Tester la réception MQTT
npm run test:singleton  # Démonstration du Singleton

# Tests NFCTagsLoader
node tests/test-nfc-tags-loader.js
node tests/exemple-nfc-tags-loader.js
```

---

## 📋 Exemple de sortie

```
🖥️  Plateforme détectée: win32
🚀 Démarrage de l'application
📌 Appuyez sur Ctrl+C pour arrêter
──────────────────────────────────────────────────
📂 Chargement du fichier CSV...
📋 En-têtes détectés: id, name, message
✅ 5 tag(s) chargé(s)
🔍 Initialisation du lecteur NFC...
📱 Lecteur uTrust 3700 F détecté: uTrust 3700F Contactless Reader 0
📥 Carte détectée
🆔 UID (7 octets): 04366509C52A81
👤 Tag: Marty McFly
💬 Message: message a
🎯 Carte cible détectée !
📤 Message MQTT publié (expire dans 3s)
──────────────────────────────
```

---

## 🆘 Dépannage rapide

### Erreur "No readers available"
- Vérifiez que le lecteur NFC est bien connecté en USB
- Windows : vérifiez que le service Smart Card est démarré
- Linux : vérifiez que pcscd est en cours d'exécution

### Erreur "Connection refused" (MQTT)
- Vérifiez que Mosquitto est démarré : `net start mosquitto` (Windows) ou `sudo systemctl start mosquitto` (Linux)
- Vérifiez le port 1883 : `netstat -an | findstr 1883` (Windows) ou `netstat -an | grep 1883` (Linux)

### Carte non détectée
- Vérifiez que la carte est bien un NTAG215
- Positionnez correctement la carte sur le lecteur
- Testez avec une autre carte

---

## 📖 Documentation détaillée

Pour plus d'informations, consultez la [**documentation complète**](./DOCUMENTATION.md) qui contient :

- Guide d'installation complet pour Windows et Linux
- Explication détaillée de l'architecture
- Configuration avancée MQTT et NFC
- Guide complet de NFCTagsLoader
- Tutoriel d'intégration ESP32
- Explication du pattern Singleton
- Documentation complète de dépannage

---

## 📄 Licence

MIT License - Libre d'utilisation et de modification.
