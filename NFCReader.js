const pcsc = require('pcsclite');
const config = require('./config');
const MQTTClient = require('./MQTTClient');

class NFCReader {
    constructor(tags) {
        this.pcsc = pcsc();
        this.reader = null;
        this.protocol = null;
        this.isReading = false;
        this.cardDetected = false;
        this.tags = tags;
        // Récupérer l'instance unique du client MQTT
        this.mqttClient = MQTTClient.getInstance();
    }

    init() {
        console.log('🔍 Initialisation du lecteur NFC...');
        
        this.pcsc.on('reader', (reader) => {
            if (this.isUTrustReader(reader)) {
                console.log(`📱 Lecteur uTrust 3700 F détecté: ${reader.name}`);
                this.reader = reader;
                this.setupReader();
            } else {
                console.log(`⏭️  Lecteur ignoré: ${reader.name}`);
            }
        });

        this.pcsc.on('error', async (err) => {
            console.error('❌ Erreur PCSC:', err.message);
            this.reader = null;
            this.cardDetected = false;
            try {
                await this.disconnectCard()
            } catch (err) {
                console.log('⚠️  Erreur déconnexion:', err.message);
            }
        });
    }

    publishMqttMessageIfUidIsKnown(uid) {
        if (this.tags.has(uid)) {
            const tagInfos = this.tags.get(uid);
            this.mqttClient.publish(uid, tagInfos);
        } else {
            console.log('❌ UID inconnu:', uid);
        }
    }


    // Vérifie si le lecteur est un uTrust 3700 F
    isUTrustReader(reader) {
        const name = reader.name.toLowerCase();
        return name.includes('utrust') && name.includes('3700');
    }

    // Configure les événements du lecteur
    setupReader() {
        this.reader.on('status', async (status) => {
            const changes = this.reader.state ^ status.state;
            
            if (changes) {
                // Carte retirée - déconnecter proprement puis réinitialiser
                if ((changes & this.reader.SCARD_STATE_EMPTY) && (status.state & this.reader.SCARD_STATE_EMPTY)) {
                    if (this.cardDetected) {
                        console.log('📤 Carte retirée');
                    }
                    try {
                        await this.disconnectCard()
                    } catch (err) {
                        console.log('⚠️  Erreur déconnexion:', err.message);
                    } finally {
                        this.cardDetected = false;
                    }
                } 
                // Carte présente - lecture de la carte et son UID
                else if ((changes & this.reader.SCARD_STATE_PRESENT) && (status.state & this.reader.SCARD_STATE_PRESENT)) {
                    console.log('📥 Carte détectée');
                    this.cardDetected = true;
                    this.readCard();
                }
            }
        });

        this.reader.on('error', async(err) => {
            console.error('❌ Erreur lecteur:', err.message);
            this.cardDetected = false;
            try {
                await this.disconnectCard()
            } catch (err) {
                console.log('⚠️  Erreur déconnexion:', err.message);
            }
        });
    }

    async readCard() {
        if (this.isReading) {
            console.log('⚠️  Lecture déjà en cours, ignoré');
            return;
        }
        
        this.isReading = true;
        console.log('🔍 Début lecture carte...');

        try {
            if (this.protocol) {
                console.log('🔄 Déconnexion précédente...');
                await this.disconnectCard();
            }

            this.protocol = await new Promise((resolve, reject) => {
                const timeout = setTimeout(() => {
                    reject(new Error('Timeout connexion'));
                }, 500);
                
                this.reader.connect({
                    share_mode: this.reader.SCARD_SHARE_SHARED,
                    protocol: this.reader.SCARD_PROTOCOL_T0 | this.reader.SCARD_PROTOCOL_T1
                }, (err, protocol) => {
                    clearTimeout(timeout);
                    if (err) {
                        reject(err);
                    } else {
                        resolve(protocol);
                    }
                });
            });

            console.log('✅ Connexion établie');
            await this.readUID();

        } catch (err) {
            console.error('❌ Erreur lecture:', err.message);
            await this.disconnectCard();
        } finally {
            this.isReading = false;
        }
    }

    async disconnectCard() {
        try {
            return await new Promise((resolve, reject) => {
                if (this.reader && this.protocol) {
                    this.reader.disconnect(this.reader.SCARD_LEAVE_CARD, (err) => {
                        if (err) {
                            reject(err);
                        }
                    });
                }
                resolve();
            });
        } finally {
            this.protocol = null;
            this.isReading = false;
        }
    }

    async readUID() {
        try {
            console.log('📖 Lecture UID...');
            
            // Essayer d'abord avec une commande GET_DATA pour récupérer l'UID complet
            const getDataCmd = Buffer.from([0xFF, 0xCA, 0x00, 0x00, 0x00]);
            const getDataResponse = await this.transmitCommand(getDataCmd, 32);
            
            if (getDataResponse && getDataResponse.length >= 7) {
                // L'UID complet de 7 octets est dans la réponse GET_DATA
                const uid = getDataResponse.slice(0, 7);
                const uidHex = uid.toString('hex').toUpperCase();
                
                console.log('🆔 UID (7 octets):', uidHex);
                console.log('📅', new Date().toLocaleString('fr-FR'));
                console.log('─'.repeat(30));
                
                this.publishMqttMessageIfUidIsKnown(uidHex);
                
                await this.disconnectCard();
            } else {
                // Fallback: lire les pages 0 et 1 pour construire l'UID de 7 octets
                console.log('🔄 Tentative avec commande READ...');
                const readCmd = Buffer.from([0x30, 0x00]); // Page 0 (retourne 4 pages = 16 octets)
                const readResponse = await this.transmitCommand(readCmd, 32);
                
                if (readResponse && readResponse.length >= 8) {
                    // Extraire l'UID de 7 octets selon la structure NTAG215
                    // Page 0: UID0, UID1, UID2, BCC0
                    // Page 1: UID3, UID4, UID5, BCC1
                    const uid = Buffer.concat([
                        readResponse.slice(0, 3),  // UID0-UID2 (3 octets de la page 0)
                        readResponse.slice(4, 8)   // UID3-UID6 (4 octets de la page 1)
                    ]);
                    const uidHex = uid.toString('hex').toUpperCase();
                    
                    console.log('🆔 UID (7 octets):', uidHex);
                    console.log('📅', new Date().toLocaleString('fr-FR'));
                    console.log('─'.repeat(30));
                    
                    this.publishMqttMessageIfUidIsKnown(uidHex);
                } else {
                    console.log('⚠️  Réponse invalide');
                    console.log('📊 Données reçues:', readResponse ? readResponse.toString('hex') : 'Aucune donnée');
                }
                
                await this.disconnectCard();
            }

        } catch (err) {
            console.error('❌ Erreur lecture:', err.message);
            await this.disconnectCard();
        }
    }

    async transmitCommand(command, cmdLength) {
        return new Promise((resolve, reject) => {
            if (!this.reader || !this.protocol) {
                reject(new Error('Aucune connexion active'));
                return;
            }

            const timeout = setTimeout(() => {
                reject(new Error('Timeout transmission'));
            }, 300);
            
            this.reader.transmit(command, cmdLength, this.protocol, (err, data) => {
                clearTimeout(timeout);
                if (err) {
                    reject(err);
                } else {
                    resolve(data);
                }
            });
        });
    }

    start() {
        console.log('🚀 Démarrage du lecteur NFC NTAG215');
        
        // Initialiser le lecteur NFC
        this.init();
    }

    stop() {
        return new Promise((resolve) => {
            console.log('\n🛑 Arrêt du lecteur NFC...');
            
            // Déconnecter la carte si nécessaire
            if (this.reader && this.protocol) {
                this.reader.disconnect(this.reader.SCARD_LEAVE_CARD, (err) => {
                    if (err) {
                        console.error('❌ Erreur déconnexion:', err.message);
                    }
                });
            }
            
            if (this.reader) {
                this.reader.close();
            }
            
            this.pcsc.close();
            resolve();
        });
    }
}

module.exports = NFCReader;

