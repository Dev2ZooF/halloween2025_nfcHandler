# Tests et Exemples

Ce dossier contient tous les scripts de test et exemples d'utilisation de l'application.

## Scripts disponibles

### 📋 Tests NFCTagsLoader

#### `test-nfc-tags-loader.js`
Test de la classe `NFCTagsLoader` qui charge et parse le fichier CSV en Map.

```bash
node tests/test-nfc-tags-loader.js
```

Teste :
- Le chargement du fichier CSV
- La structure Map avec UID comme clé
- La recherche par UID (`findTagByUid`)
- La vérification d'existence (`hasTag`)
- La récupération de tous les UIDs (`getAllUids`)

#### `exemple-nfc-tags-loader.js`
Exemple complet d'intégration de la classe `NFCTagsLoader` dans l'application.

```bash
node tests/exemple-nfc-tags-loader.js
```

Démontre :
- Le chargement des tags au démarrage
- L'itération sur la Map
- La recherche d'un tag lors de la détection NFC
- L'utilisation de `hasTag` pour des vérifications rapides

#### `test-map-structure.js`
Test de la structure Map avec valeurs manquantes.

```bash
node tests/test-map-structure.js
```

Vérifie :
- Que les valeurs vides ne créent pas de propriétés
- Que l'UID n'est pas inclus dans les objets de valeur
- Que seules les propriétés avec valeur sont présentes

#### `test-final.js`
Test complet de toutes les fonctionnalités de NFCTagsLoader.

```bash
node tests/test-final.js
```

Vérifie :
- Le type de structure (Map)
- `findTagByUid()` fonctionne correctement
- `hasTag()` pour la vérification d'existence
- `getAllUids()` retourne tous les UIDs
- Les valeurs manquantes sont bien gérées
- L'itération sur la Map fonctionne

### 🔌 Tests MQTT

#### `test-mqtt.js`
Simule un abonné MQTT (comme un ESP32) pour tester la publication de messages.

```bash
node tests/test-mqtt.js
```

**Prérequis** : Le broker Mosquitto doit être démarré :
- Windows : `net start mosquitto`
- Linux : `sudo systemctl start mosquitto`

### 🔗 Tests Singleton Pattern

#### `exemple-singleton.js`
Démonstration du pattern Singleton avec la classe `MQTTClient`.

```bash
node tests/exemple-singleton.js
```

## Exécution depuis le répertoire racine

Tous les scripts peuvent être exécutés depuis le répertoire racine du projet en utilisant le chemin relatif :

```bash
node tests/[nom-du-script].js
```

## Structure des tests

```
tests/
├── README.md                      # Ce fichier
├── test-nfc-tags-loader.js       # Test NFCTagsLoader
├── exemple-nfc-tags-loader.js    # Exemple NFCTagsLoader
├── test-mqtt.js                  # Test MQTT
└── exemple-singleton.js          # Exemple Singleton
```

