const morgan = require('morgan');
const fs = require('fs');
const path = require('path');

/**
 * Configure le logging pour l'application
 * @param {Object} app - L'instance Express
 */
function setupLogging(app) {

  // Créer le dossier logs s'il n'existe pas
  const logDir = path.join(__dirname, '..', 'logs');
  if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir, { recursive: true });
  }

  // Stream pour les logs d'accès (toutes les requêtes)
  const accessLogStream = fs.createWriteStream(
    path.join(logDir, 'access.log'),
    { flags: 'a' } // 'a' pour append (ne pas écraser)
  );

  // Stream pour les logs d'erreurs (seulement 4xx, 5xx)
  const errorLogStream = fs.createWriteStream(
    path.join(logDir, 'error.log'),
    { flags: 'a' }
  );

  // 1. Logger toutes les requêtes dans access.log
  app.use(morgan('combined', { 
    stream: accessLogStream,
    skip: (req, res) => req.url.startsWith('/static') // Ignorer les routes liées aux stats
  }));

  // 2. Logger seulement les erreurs dans error.log
  app.use(morgan('combined', {
    stream: errorLogStream,
    skip: (req, res) => res.statusCode < 400 
  }));

  console.log(`✅ Logging configuré. Logs dans: ${logDir}`);
}

module.exports = { setupLogging };