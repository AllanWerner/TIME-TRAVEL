const express = require('express');
const mongoose = require('mongoose');
const morgan = require('morgan');
const cors = require('cors');
require('dotenv').config();

const loggingConfig = require('./config/logging');
const connectDB = require('./config/mongo.config');


const timelineRoutes = require('./routes/timelines');
const characterRoutes = require('./routes/characters');
const artefactRoutes = require('./routes/artefacts');
const voyageRoutes = require('./routes/voyages');
const statsRoutes = require('./routes/stats');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./swagger.json');


const app = express();



// Middleware
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configuration du logging 
loggingConfig.setupLogging(app);

//Connexion à la base de données 
connectDB()

//Route de base
app.get('/', (req, res) => {
  res.json({
    message: 'Bienvenue au TimeTravel Museum API',
    version: '1.0.0',
    documentation: '/api-docs'
  });
});


// Routes API v1
app.use('/api/v1/timelines', timelineRoutes);
app.use('/api/v1/characters', characterRoutes);
app.use('/api/v1/artefacts', artefactRoutes);
app.use('/api/v1/voyages', voyageRoutes);
app.use('/api/v1/stats', statsRoutes);

// Documentation Swagger
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Gestion des erreurs
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Une erreur est survenue' });
});

//Route 404
app.use((req, res) => {
  res.status(404).json({ error: 'Route non trouvée' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Serveur démarré sur le port ${PORT}`);
});

module.exports = app;
