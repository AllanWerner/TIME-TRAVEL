const checkTimeParadox = async (req, res, next) => {
  try {
    const { birthYear, deathYear } = req.body;

    // Vérifier que la mort ne précède pas la naissance
    if (birthYear && deathYear && deathYear < birthYear) {
      return res.status(400).json({
        error: 'Paradoxe temporel détecté',
        message: 'L\'année de décès ne peut précéder l\'année de naissance'
      });
    }

    next();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { checkTimeParadox };

