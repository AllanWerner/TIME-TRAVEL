const mongoose = require('mongoose')

const connectDB = async () => {
    try {
        await mongoose.connect("mongodb://127.0.0.1:27017/timetravel");
        console.log(" ✅ Connexion à MongoDB établie avec succès.");
    } catch (err) {
        console.error(" ❌ Erreur de connexion à MongoDB : ", err.message);
        process.exit(1);
    }

    // Événements de connexion
    mongoose.connection.on('error', (err) => {
      console.error('❌ Erreur MongoDB:', err);
    });
    
    mongoose.connection.on('disconnected', () => {
      console.log('⚠️  MongoDB déconnecté');
    });
}

module.exports = connectDB ;