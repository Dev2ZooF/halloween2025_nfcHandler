# Documentation complète - Lecteur NFC NTAG215

Programme Node.js pour lire les UID des cartes NTAG215 via un lecteur NFC uTrust 3700 F connecté en USB, avec intégration MQTT pour l'IoT.

---

## 📑 Table des matières

1. [Vue d'ensemble](#vue-densemble)
2. [Prérequis](#prérequis)
3. [Installation](#installation)
4. [Utilisation](#utilisation)
5. [Architecture](#architecture)
6. [Configuration](#configuration)
7. [NFCTagsLoader - Gestion des tags](#nfctagsloader---gestion-des-tags)
8. [MQTT - Communication IoT](#mqtt---communication-iot)
9. [Pattern Singleton](#pattern-singleton)
10. [Scripts et tests](#scripts-et-tests)
11. [Dépannage](#dépannage)

---

## Vue d'ensemble

### Fonctionnalités principales

- ✅ Lecture des UID des cartes NTAG215
- ✅ Compatible Windows et Linux
- ✅ Utilise le protocole PCSC
- ✅ Interface console intuitive
- ✅ Détection automatique des cartes
- ✅ Gestion d'erreurs robuste
- ✅ Gestion des tags NFC via fichier CSV
- ✅ **Notifications MQTT** pour intégration IoT (ESP32, etc.)
- ✅ **Messages avec expiration** (MQTT 5.0)
- ✅ **Architecture modulaire** (séparation NFC/MQTT/Tags)
- ✅ **Pattern Singleton** pour la connexion MQTT

### Structure du projet

```
nfcHandler/
├── index.js                    # Point d'entrée de l'application
├── NFCReader.js                # Classe de gestion du lecteur NFC
├── MQTTClient.js               # Classe de gestion MQTT (Singleton)
├── NFCTagsLoader.js            # Classe de gestion des tags CSV
├── config.js                   # Configuration centralisée
├── nfcTags.csv                 # Base de données des tags NFC
├── package.json                # Configuration npm
├── tests/                      # Scripts de test
│   ├── test-nfc-tags-loader.js
│   ├── exemple-nfc-tags-loader.js
│   ├── test-mqtt.js
│   └── exemple-singleton.js
└── DOCUMENTATION.md            # Ce fichier
```

---

## Prérequis

### Windows
- Node.js 14+ installé
- Pilotes uTrust 3700 F installés
- Service Windows Smart Card en cours d'exécution
- Mosquitto (broker MQTT)

### Linux
- Node.js 14+ installé
- Bibliothèque PCSC-Lite installée
- Permissions appropriées pour accéder au lecteur
- Mosquitto (broker MQTT)

---

## Installation

### 1. Cloner ou télécharger le projet

```bash
git clone <url-du-repo>
cd nfcHandler
```

### 2. Installer les dépendances Node.js

```bash
npm install
```

### 3. Installer les dépendances système

#### Linux (Ubuntu/Debian)

```bash
# PCSC-Lite pour NFC
sudo apt-get install libpcsclite1 libpcsclite-dev pcscd

# Mosquitto pour MQTT
sudo apt install mosquitto mosquitto-clients -y
sudo systemctl start mosquitto
sudo systemctl enable mosquitto
```

#### Linux (CentOS/RHEL/Fedora)

```bash
# PCSC-Lite
sudo yum install pcsc-lite pcsc-lite-devel
# ou
sudo dnf install pcsc-lite pcsc-lite-devel

# Mosquitto
sudo yum install mosquitto mosquitto-clients
sudo systemctl start mosquitto
sudo systemctl enable mosquitto
```

#### Windows

```powershell
# Télécharger et installer Mosquitto depuis
# https://mosquitto.org/download/

# Démarrer le service
net start mosquitto
```

---

## Utilisation

### Démarrage rapide

1. **Connecter le lecteur uTrust 3700 F** via USB

2. **Démarrer le broker MQTT**
   ```bash
   # Windows
   net start mosquitto
   
   # Linux
   sudo systemctl start mosquitto
   ```

3. **Configurer l'UID cible** dans `config.js`
   ```javascript
   nfc: {
       targetUID: '04366509C52A81',  // Remplacer par votre UID
   }
   ```

4. **Démarrer le programme**
   ```bash
   npm start
   # ou
   node index.js
   ```

5. **Approcher une carte NTAG215** du lecteur

6. **L'UID s'affichera automatiquement** dans la console

### Exemple de sortie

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
🔍 Début lecture carte...
✅ Connexion établie
📖 Lecture UID...
🆔 UID (7 octets): 04366509C52A81
👤 Tag: Marty McFly
💬 Message: message a
📅 24/10/2024, 22:30:25
🎯 Carte cible détectée !
📤 Message MQTT publié (expire dans 3s)
──────────────────────────────
```

---

## Architecture

### 📐 Diagramme de l'architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                          index.js                               │
│                    (Point d'entrée)                             │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ instancie
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                       NFCReader.js                              │
│                  (Gestion lecteur NFC)                          │
│                                                                 │
│  • init()           - Initialise le lecteur PCSC                │
│  • setupReader()    - Configure les événements                  │
│  • readCard()       - Lit la carte NFC                          │
│  • readUID()        - Extrait l'UID                             │
│  • disconnectCard() - Déconnecte proprement                     │
│  • start()          - Démarre le service                        │
│  • stop()           - Arrête le service                         │
└────────────────┬───────────────────────┬────────────────────────┘
                 │                       │
                 │ utilise               │ utilise
                 ▼                       ▼
┌────────────────────────────┐  ┌───────────────────────────────┐
│     MQTTClient.js          │  │    NFCTagsLoader.js           │
│  (MQTT - SINGLETON)        │  │  (Gestion tags CSV - MAP)     │
│                            │  │                               │
│  • getInstance()           │  │  • load() → Map               │
│  • init()                  │  │  • getTags()                  │
│  • publish(uid)            │  │  • findTagByUid(uid)          │
│  • isConnected()           │  │  • hasTag(uid)                │
│  • close()                 │  │  • getAllUids()               │
└────────────┬───────────────┘  └───────────────────────────────┘
             │
             │ utilise
             ▼
┌─────────────────────────────────────────────────────────────────┐
│                         config.js                               │
│                  (Configuration centralisée)                    │
│                                                                 │
│  • mqtt.brokerUrl         - URL du broker                       │
│  • mqtt.topic             - Topic de publication                │
│  • mqtt.messageExpiry     - Durée de vie des messages           │
│  • nfc.targetUID          - UID de la carte cible               │
└─────────────────────────────────────────────────────────────────┘
```

### 🔄 Flux d'exécution

#### 1. Démarrage de l'application

```
index.js
   ├─> NFCTagsLoader.load()     (Charge les tags CSV)
   ├─> MQTTClient.init()         (Connexion au broker)
   └─> NFCReader.start()         (Initialisation PCSC)
```

#### 2. Détection de carte

```
Carte posée sur le lecteur
   │
   └─> Événement SCARD_STATE_PRESENT
          │
          └─> NFCReader.readCard()
                 │
                 ├─> Connexion à la carte (PCSC)
                 │
                 └─> NFCReader.readUID()
                        │
                        ├─> Lecture UID (commande GET_DATA)
                        │
                        ├─> NFCTagsLoader.findTagByUid(uid)
                        │
                        ├─> Vérification UID == targetUID
                        │
                        └─> Si match : MQTTClient.publish(uid)
                                          │
                                          └─> Message publié sur MQTT
                                                 (avec expiration 3s)
```

#### 3. Retrait de carte

```
Carte retirée du lecteur
   │
   └─> Événement SCARD_STATE_EMPTY
          │
          └─> NFCReader.disconnectCard()
                 │
                 └─> Réinitialisation des états
```

#### 4. Arrêt de l'application

```
Ctrl+C / SIGINT
   │
   └─> NFCReader.stop()
          ├─> MQTTClient.close()       (Fermeture MQTT)
          ├─> disconnectCard()         (Déconnexion carte)
          └─> pcsc.close()             (Fermeture PCSC)
```

### 🧩 Séparation des responsabilités

#### `index.js`
- **Rôle** : Bootstrap de l'application
- **Responsabilités** :
  - Vérification de la plateforme (Windows/Linux)
  - Instanciation de NFCReader et NFCTagsLoader
  - Gestion des signaux d'arrêt (SIGINT, SIGTERM)

#### `NFCReader.js`
- **Rôle** : Gestion du lecteur NFC
- **Responsabilités** :
  - Communication avec le lecteur via PCSC
  - Détection des événements (carte présente/absente)
  - Lecture de l'UID
  - Orchestration des différents composants
  - **Ne gère PAS** : La logique MQTT (délégation à MQTTClient)

#### `MQTTClient.js`
- **Rôle** : Gestion de la communication MQTT
- **Pattern** : **Singleton** (une seule instance dans toute l'application)
- **Responsabilités** :
  - Connexion au broker MQTT
  - Publication des messages avec expiration
  - Gestion des événements MQTT (connect, error, close)
  - Reconnexion automatique
  - Garantit une seule connexion au broker
  - **Ne gère PAS** : La logique NFC

#### `NFCTagsLoader.js`
- **Rôle** : Gestion des tags NFC via CSV
- **Responsabilités** :
  - Lecture et parsing du fichier CSV
  - Transformation en Map avec UID comme clé
  - Recherche rapide de tags par UID (O(1))
  - Vérification d'existence de tags
  - Gestion des valeurs vides
  - **Ne gère PAS** : La logique NFC ou MQTT

#### `config.js`
- **Rôle** : Configuration centralisée
- **Responsabilités** :
  - Paramètres MQTT (broker, topic, expiration)
  - Paramètres NFC (UID cible)
  - Point unique de configuration

---

## Configuration

### Fichier `config.js`

```javascript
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
        topic: 'nfc/card/detected',                 // Topic de publication
        messageExpiry: 3,                           // Durée de vie du message en secondes
        qos: 1,                                     // Quality of Service (0, 1, ou 2)
    },

    // Configuration NFC
    nfc: {
        targetUID: '04366509C52A81',                // UID de la carte à surveiller
    }
};
```

### Paramètres modifiables

#### MQTT

- **`brokerUrl`** : Adresse du broker (ex: `mqtt://192.168.1.100:1883` pour un broker distant)
- **`topic`** : Topic MQTT sur lequel publier
- **`messageExpiry`** : Durée de vie du message en secondes (nécessite MQTT 5.0)
- **`qos`** : Quality of Service (0, 1, ou 2)

#### NFC

- **`targetUID`** : UID de la carte à surveiller (seule cette carte déclenchera une publication MQTT)

> ⚠️ **Important** : Le service MQTT est obligatoire pour le fonctionnement du programme. Si la connexion au broker MQTT échoue, le programme affichera un message d'erreur et se terminera automatiquement.

---

## NFCTagsLoader - Gestion des tags

### Description

La classe `NFCTagsLoader` charge et parse le fichier `nfcTags.csv` au démarrage de l'application et le transforme en **Map** avec l'UID comme clé. Cette classe n'inclut dans les objets que les propriétés qui ont des valeurs non vides.

### Fonctionnalités

- ✅ Lecture automatique du fichier CSV
- ✅ Parsing intelligent qui ignore les valeurs vides
- ✅ Support des guillemets et points-virgules dans les valeurs
- ✅ Gestion des fins de ligne Windows (CRLF) et Unix (LF)
- ✅ Structure Map avec UID comme clé pour une recherche O(1)
- ✅ Méthodes de recherche et vérification rapides
- ✅ Retourne uniquement les propriétés avec des valeurs

### Format du fichier CSV

Le fichier `nfcTags.csv` doit être au format suivant :
- Séparateur : `;` (point-virgule)
- **Première colonne obligatoire : `uid`** (identifiant unique)
- Première ligne : en-têtes des colonnes
- Valeurs entre guillemets doubles : `"valeur"`
- Les valeurs vides ou manquantes sont ignorées dans le JSON résultant

#### Exemple de fichier CSV

```csv
uid;name;message
"04366509C52A81";"Marty McFly";"message a"
"043C3D09C52A81";;"message b"
"04376509C52A81";"George McFly";
```

#### Résultat (Map)

```javascript
Map {
  "04366509C52A81" => { "name": "Marty McFly", "message": "message a" },
  "043C3D09C52A81" => { "message": "message b" },
  "04376509C52A81" => { "name": "George McFly" }
}
```

> ⚠️ **Remarques** : 
> - Les propriétés `name` et `message` sont absentes des objets 2 et 3 car leurs valeurs étaient vides dans le CSV
> - L'UID n'est **pas inclus** dans les objets de valeur, il sert de clé dans la Map

### API de NFCTagsLoader

#### `constructor()`

Crée une nouvelle instance de `NFCTagsLoader`.

```javascript
const loader = new NFCTagsLoader();
```

#### `load(): Map`

Charge et parse le fichier CSV `nfcTags.csv`.

**Retourne** : Une Map des tags NFC avec l'UID comme clé (uniquement les propriétés avec des valeurs).

```javascript
const tags = loader.load();  // Map { "uid1" => {data1}, "uid2" => {data2}, ... }
```

#### `getTags(): Map`

Récupère tous les tags chargés précédemment.

**Retourne** : La Map des tags chargés.

```javascript
const tags = loader.getTags();
```

#### `findTagByUid(uid: string): Object|undefined`

Trouve un tag par son UID.

**Paramètres** :
- `uid` (string) : L'UID du tag à rechercher

**Retourne** : L'objet tag trouvé ou `undefined` si non trouvé.

```javascript
const tag = loader.findTagByUid('04366509C52A81');
// Retourne: { "name": "Marty McFly", "message": "message a" }
```

#### `hasTag(uid: string): boolean`

Vérifie rapidement si un UID existe dans les tags.

**Paramètres** :
- `uid` (string) : L'UID à vérifier

**Retourne** : `true` si l'UID existe, `false` sinon.

```javascript
if (loader.hasTag('04366509C52A81')) {
    console.log('Ce tag existe !');
}
```

#### `getAllUids(): Array<string>`

Récupère la liste de tous les UIDs enregistrés.

**Retourne** : Un tableau contenant tous les UIDs.

```javascript
const uids = loader.getAllUids();
// Retourne: ['04366509C52A81', '043C3D09C52A81', ...]
```

### Utilisation de NFCTagsLoader

#### Chargement basique

```javascript
const NFCTagsLoader = require('./NFCTagsLoader');

// Créer une instance et charger les tags
const loader = new NFCTagsLoader();
const tags = loader.load();

console.log(`${tags.size} tags chargés`);

// Itérer sur tous les tags
for (const [uid, tagData] of tags) {
    console.log(`UID: ${uid}`, tagData);
}
```

#### Recherche par UID

```javascript
const NFCTagsLoader = require('./NFCTagsLoader');

const loader = new NFCTagsLoader();
loader.load();

// Rechercher un tag spécifique
const tag = loader.findTagByUid('04366509C52A81');

if (tag) {
    console.log('Tag trouvé:', tag);
    // Affiche: { name: 'Marty McFly', message: 'message a' }
    console.log('Nom:', tag.name);
    console.log('Message:', tag.message);
} else {
    console.log('Tag non trouvé');
}
```

#### Vérification rapide d'existence

```javascript
// Vérifier rapidement si un UID existe
if (loader.hasTag('04366509C52A81')) {
    console.log('Ce tag est enregistré !');
    const tagData = loader.findTagByUid('04366509C52A81');
    console.log('Données:', tagData);
}
```

#### Intégration dans l'application

```javascript
const NFCTagsLoader = require('./NFCTagsLoader');
const NFCReader = require('./NFCReader');

// Charger les tags au démarrage
const tagsLoader = new NFCTagsLoader();
tagsLoader.load();

// Dans le callback de détection NFC
function onCardDetected(uid) {
    // Vérification rapide
    if (!tagsLoader.hasTag(uid)) {
        console.log('❌ Tag inconnu');
        return;
    }
    
    // Récupération des données
    const tag = tagsLoader.findTagByUid(uid);
    
    console.log('✅ Tag reconnu:', tag.name || 'Sans nom');
    
    if (tag.message) {
        // Publier le message via MQTT par exemple
        mqttClient.publish(tag.message);
    }
}
```

### Gestion des erreurs

Si le fichier CSV n'existe pas ou est mal formaté, la méthode `load()` retourne une Map vide et affiche un message d'erreur dans la console :

```
❌ Erreur lors du chargement du fichier CSV: ENOENT: no such file or directory
```

Si la première colonne n'est pas "uid" :

```
❌ La première colonne doit être "uid"
```

### Notes techniques

- Le fichier CSV doit être encodé en UTF-8
- La première colonne **doit être nommée "uid"** (obligatoire)
- Les fins de ligne Windows (CRLF) et Unix (LF) sont automatiquement gérées
- Les espaces autour des valeurs sont automatiquement supprimés
- Les lignes vides sont ignorées
- Les lignes sans UID sont ignorées avec un avertissement
- Les valeurs vides (`""` ou `;;`) ne créent pas de propriété dans l'objet JSON
- L'UID n'est pas inclus dans les objets de valeur (il sert de clé)

---

## MQTT - Communication IoT

### Utilisation de MQTT

#### 1. Tester la réception des messages (Terminal 1)

```bash
# S'abonner au topic
mosquitto_sub -h localhost -t "nfc/card/detected" -v
```

#### 2. Démarrer l'application NFC (Terminal 2)

```bash
npm start
```

#### 3. Passer la carte NFC cible

Lorsque la carte avec l'UID `04366509C52A81` est détectée, vous verrez :

**Console Node.js :**
```
🆔 UID (7 octets): 04366509C52A81
🎯 Carte cible détectée !
📤 Message MQTT publié (expire dans 3s)
```

**Terminal mosquitto_sub :**
```
nfc/card/detected {"uid":"04366509C52A81","timestamp":1234567890,"date":"2024-01-01T12:00:00.000Z"}
```

### Format du message MQTT

```json
{
  "uid": "04366509C52A81",
  "timestamp": 1234567890,
  "date": "2024-01-01T12:00:00.000Z"
}
```

**Propriétés MQTT 5.0 :**
- `messageExpiryInterval`: 3 secondes
- `qos`: 1 (au moins une fois)

### 📡 Intégration avec l'ESP32

```
┌──────────────┐          MQTT           ┌──────────────┐
│  PC Node.js  │ ───────publish────────> │   Mosquitto  │
│  NFCReader   │  topic: nfc/card        │    Broker    │
└──────────────┘  payload: {uid, date}   └──────┬───────┘
                                                │
                                                │ subscribe
                                                ▼
                                         ┌──────────────┐
                                         │    ESP32     │
                                         │  (Arduino)   │
                                         │              │
                                         │  Action:     │
                                         │  - LED       │
                                         │  - Buzzer    │
                                         │  - Servo     │
                                         └──────────────┘
```

### Code Arduino ESP32

```cpp
#include <WiFi.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>

const char* ssid = "VOTRE_SSID";
const char* password = "VOTRE_PASSWORD";
const char* mqtt_server = "192.168.1.10";  // IP de votre PC

WiFiClient espClient;
PubSubClient client(espClient);

void callback(char* topic, byte* payload, unsigned int length) {
  // Parser le JSON
  DynamicJsonDocument doc(256);
  deserializeJson(doc, payload, length);
  
  String uid = doc["uid"];
  long timestamp = doc["timestamp"];
  
  Serial.println("Carte détectée: " + uid);
  
  // Votre action ici (LED, buzzer, etc.)
  digitalWrite(LED_PIN, HIGH);
  delay(1000);
  digitalWrite(LED_PIN, LOW);
}

void setup() {
  Serial.begin(115200);
  WiFi.begin(ssid, password);
  
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  
  client.setServer(mqtt_server, 1883);
  client.setCallback(callback);
  
  // Connexion MQTT
  while (!client.connected()) {
    if (client.connect("ESP32Client")) {
      Serial.println("Connecté au broker MQTT");
      client.subscribe("nfc/card/detected");
    } else {
      delay(5000);
    }
  }
}

void loop() {
  client.loop();
}
```

#### Bibliothèques Arduino nécessaires

- `WiFi` (intégré ESP32)
- `PubSubClient` par Nick O'Leary
- `ArduinoJson` par Benoit Blanchon

### 🔒 Sécurité (Production)

Pour un usage en production, configurez l'authentification :

**mosquitto.conf :**
```conf
listener 1883
allow_anonymous false
password_file /etc/mosquitto/passwd
```

**Créer un utilisateur :**
```bash
mosquitto_passwd -c /etc/mosquitto/passwd username
```

**Modifier config.js :**
```javascript
mqtt: {
    options: {
        username: 'username',
        password: 'password',
        // ...
    }
}
```

---

## Pattern Singleton

### 🎯 Qu'est-ce qu'un Singleton ?

Le **Singleton** est un pattern de conception qui garantit qu'une classe n'a **qu'une seule instance** dans toute l'application, et fournit un point d'accès global à cette instance.

### 🔍 Pourquoi utiliser un Singleton pour MQTTClient ?

#### ✅ Avantages

1. **Une seule connexion MQTT** : Évite d'ouvrir plusieurs connexions au broker
2. **État partagé** : Tous les composants utilisent le même état de connexion
3. **Économie de ressources** : Une seule connexion consomme moins de mémoire et de bande passante
4. **Cohérence** : Tous les messages passent par le même canal
5. **Facilité d'utilisation** : Accès depuis n'importe où dans le code

#### ❌ Sans Singleton (Problème)

```javascript
// index.js
const mqtt1 = new MQTTClient();  // Connexion 1

// NFCReader.js
const mqtt2 = new MQTTClient();  // Connexion 2 (différente!)

// Problème : 2 connexions distinctes au broker !
```

#### ✅ Avec Singleton (Solution)

```javascript
// index.js
const mqtt1 = MQTTClient.getInstance();  // Instance unique

// NFCReader.js
const mqtt2 = MQTTClient.getInstance();  // Même instance !

// mqtt1 === mqtt2 → true
```

### 🛠️ Implémentation du Singleton

```javascript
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
    
    // ... autres méthodes
}
```

### 📖 Utilisation du Singleton

#### Option 1 : Méthode `getInstance()` (Recommandée)

```javascript
const MQTTClient = require('./MQTTClient');

// Récupérer l'instance unique
const mqttClient = MQTTClient.getInstance();

// Utiliser l'instance
mqttClient.init();
mqttClient.publish('04366509C52A81');
```

#### Option 2 : Avec `new` (Fonctionne aussi)

```javascript
const MQTTClient = require('./MQTTClient');

// Même avec "new", on obtient le singleton
const mqttClient = new MQTTClient();

// C'est la même instance !
const sameInstance = new MQTTClient();
console.log(mqttClient === sameInstance);  // true
```

### 🏗️ Architecture avec Singleton

```
┌─────────────────────────────────────────────────────────────┐
│                        index.js                             │
│                                                             │
│  const mqttClient = MQTTClient.getInstance();               │
│  mqttClient.start();                                        │
└────────────────────────┬────────────────────────────────────┘
                         │
                         │ réutilise la même instance
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                      NFCReader.js                           │
│                                                             │
│  constructor() {                                            │
│    this.mqttClient = MQTTClient.getInstance();              │
│    // ↑ Récupère la MÊME instance que index.js             │
│  }                                                          │
│                                                             │
│  publishMqttMessage(uid) {                                  │
│    this.mqttClient.publish(uid);  // Utilise le singleton  │
│  }                                                          │
└─────────────────────────────────────────────────────────────┘
                         │
                         │ toutes les références pointent vers
                         ▼
┌─────────────────────────────────────────────────────────────┐
│              MQTTClient (Instance Unique)                   │
│                                                             │
│  • Une seule connexion au broker                            │
│  • État partagé (connected, client)                         │
│  • Méthodes : init(), publish(), close()                    │
└─────────────────────────────────────────────────────────────┘
```

### ⚠️ Quand utiliser un Singleton ?

✅ **Bon pour :**
- Connexions réseau (MQTT, WebSocket, DB)
- Gestionnaires de configuration
- Caches globaux
- Loggers

❌ **Mauvais pour :**
- Classes avec beaucoup de logique métier
- Classes nécessitant plusieurs instances
- Objets avec état mutable complexe (difficile à tester)

---

## Scripts et tests

### 🛠️ Scripts disponibles

```bash
npm start               # Démarrer l'application NFC
npm run test:mqtt       # Tester la réception MQTT (simule un ESP32)
npm run test:singleton  # Démonstration du pattern Singleton
```

### 📋 Tests NFCTagsLoader

#### Test basique

```bash
node tests/test-nfc-tags-loader.js
```

Test de la classe `NFCTagsLoader` qui charge et parse le fichier CSV.

#### Exemple d'intégration

```bash
node tests/exemple-nfc-tags-loader.js
```

Exemple complet d'intégration de la classe `NFCTagsLoader` dans l'application.

### 🔌 Tests MQTT

#### Test MQTT

```bash
node tests/test-mqtt.js
```

Simule un abonné MQTT (comme un ESP32) pour tester la publication de messages.

**Prérequis** : Le broker Mosquitto doit être démarré.

### 🔗 Tests Singleton Pattern

#### Exemple singleton

```bash
node tests/exemple-singleton.js
```

Démonstration du pattern Singleton avec la classe `MQTTClient`.

---

## Dépannage

### Erreur "No readers available"

- Vérifiez que le lecteur est bien connecté
- Sur Windows : vérifiez que le service Smart Card est démarré
- Sur Linux : vérifiez que le daemon pcscd est en cours d'exécution

### Erreur "Permission denied" (Linux)

- Ajoutez votre utilisateur au groupe pcscd :
  ```bash
  sudo usermod -a -G pcscd $USER
  ```
- Redémarrez votre session

### Carte non détectée

- Vérifiez que la carte est bien un NTAG215
- Assurez-vous que la carte est correctement positionnée
- Testez avec une autre carte

### Erreur "Connection refused" ou programme qui se termine au démarrage (MQTT)

- Vérifier que Mosquitto est démarré : `systemctl status mosquitto` (Linux) ou `sc query mosquitto` (Windows)
- Vérifier le port 1883 : `netstat -an | grep 1883` (Linux) ou `netstat -an | findstr 1883` (Windows)
- Vérifier que l'URL du broker dans `config.js` est correcte
- Le programme attend 5 secondes avant de se terminer si la connexion échoue

### Message MQTT non reçu

- Vérifier que l'UID cible est correct dans `config.js`
- Regarder les logs de l'application
- Vérifier que mosquitto_sub est bien abonné au bon topic

### Broker MQTT distant

Modifier `brokerUrl` dans `config.js` :
```javascript
brokerUrl: 'mqtt://192.168.1.100:1883'
```

### Fichier CSV non chargé

- Vérifier que le fichier `nfcTags.csv` existe
- Vérifier que le fichier est encodé en UTF-8
- Vérifier le format du fichier (séparateur `;`, guillemets `"`)

---

## 🎯 Avantages de cette architecture

### ✅ **Séparation des préoccupations**
- Chaque classe a une responsabilité unique et bien définie
- Facile à comprendre et à maintenir

### ✅ **Réutilisabilité**
- `MQTTClient` peut être utilisé indépendamment dans d'autres projets
- `NFCTagsLoader` peut gérer n'importe quel CSV avec le même format
- `NFCReader` est découplé du transport MQTT grâce au pattern singleton

### ✅ **Testabilité**
- Chaque classe peut être testée isolément
- Mock facilité pour les tests unitaires

### ✅ **Extensibilité**
- Facile d'ajouter d'autres protocoles (HTTP, WebSocket)
- Facile d'ajouter d'autres types de lecteurs NFC
- Facile d'ajouter d'autres sources de données (DB, API)

### ✅ **Configuration centralisée**
- Un seul fichier à modifier (`config.js`)
- Pas de valeurs en dur dans le code

### ✅ **Pattern Singleton pour MQTT**
- Une seule connexion MQTT pour toute l'application
- État partagé entre tous les composants
- Économie de ressources (mémoire, connexions)
- Accès global simplifié

---

## Licence

MIT License - Libre d'utilisation et de modification.

