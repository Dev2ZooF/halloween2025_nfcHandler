const fs = require('fs');
const path = require('path');

class NFCTagsLoader {
    constructor() {
        this.tags = new Map();
        this.csvFilePath = path.join(__dirname, 'nfcTags.csv');
    }

    /**
     * Charge et parse le fichier CSV
     * @returns {Map} Map des tags NFC avec l'UID comme clé
     */
    load() {
        try {
            console.log('📂 Chargement du fichier CSV...');
            
            // Lire le fichier CSV
            const csvContent = fs.readFileSync(this.csvFilePath, 'utf-8');
            
            // Normaliser les fins de ligne (Windows/Unix) et séparer les lignes
            const lines = csvContent
                .replace(/\r\n/g, '\n')  // Remplacer CRLF par LF
                .replace(/\r/g, '\n')     // Remplacer CR par LF
                .split('\n')
                .filter(line => line.trim() !== '');
            
            if (lines.length === 0) {
                console.log('⚠️  Fichier CSV vide');
                return new Map();
            }
            
            // Récupérer les en-têtes (première ligne)
            const headers = this.parseCSVLine(lines[0]);
            console.log(`📋 En-têtes détectés: ${headers.join(', ')}`);
            
            // Vérifier que la première colonne est "uid"
            if (headers[0].toLowerCase() !== 'uid') {
                console.error('❌ La première colonne doit être "uid"');
                return new Map();
            }
            
            // Parser chaque ligne de données (ignorer la première ligne d'en-têtes)
            this.tags = new Map();
            for (let i = 1; i < lines.length; i++) {
                const values = this.parseCSVLine(lines[i]);
                
                // La première valeur est l'UID (obligatoire)
                const uid = values[0] ? values[0].trim() : '';
                
                // Ignorer les lignes sans UID
                if (!uid) {
                    console.log(`⚠️  Ligne ${i + 1} ignorée : UID manquant`);
                    continue;
                }
                
                // Créer un objet avec les autres propriétés (sauf l'UID)
                const tagObject = {};
                for (let j = 1; j < headers.length; j++) {
                    // Ajouter la propriété seulement si la valeur existe et n'est pas vide
                    if (values[j] && values[j].trim() !== '') {
                        // Remplacer les \n et \t littéraux par de vrais caractères d'échappement
                        tagObject[headers[j]] = values[j].trim()
                            .replace(/\\n/g, '\n')
                            .replace(/\\t/g, '\t');
                    }
                }
                
                // Ajouter à la Map avec l'UID comme clé
                this.tags.set(uid, tagObject);
            }
            
            console.log(`✅ ${this.tags.size} tag(s) chargé(s)`);
            return this.tags;
            
        } catch (error) {
            console.error('❌ Erreur lors du chargement du fichier CSV:', error.message);
            return new Map();
        }
    }

    /**
     * Parse une ligne CSV en gérant les guillemets et les points-virgules
     * @param {string} line - La ligne à parser
     * @returns {Array} Tableau de valeurs
     */
    parseCSVLine(line) {
        const values = [];
        let currentValue = '';
        let insideQuotes = false;
        
        for (let i = 0; i < line.length; i++) {
            const char = line[i];
            
            if (char === '"') {
                insideQuotes = !insideQuotes;
            } else if (char === ';' && !insideQuotes) {
                values.push(currentValue);
                currentValue = '';
            } else {
                currentValue += char;
            }
        }
        
        // Ajouter la dernière valeur
        values.push(currentValue);
        
        return values;
    }

    /**
     * Récupère tous les tags chargés
     * @returns {Map} Map des tags avec l'UID comme clé
     */
    getTags() {
        return this.tags;
    }

    /**
     * Trouve un tag par son UID
     * @param {string} uid - L'UID du tag à rechercher
     * @returns {Object|undefined} Le tag trouvé ou undefined
     */
    findTagByUid(uid) {
        return this.tags.get(uid);
    }

    /**
     * Vérifie si un UID existe dans les tags
     * @param {string} uid - L'UID à vérifier
     * @returns {boolean} True si l'UID existe
     */
    hasTag(uid) {
        return this.tags.has(uid);
    }

    /**
     * Récupère la liste de tous les UIDs
     * @returns {Array<string>} Tableau des UIDs
     */
    getAllUids() {
        return Array.from(this.tags.keys());
    }
}

module.exports = NFCTagsLoader;

