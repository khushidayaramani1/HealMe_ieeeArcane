const pool = require('../config/database');

const getPatients = async (req, res) => {
  try {
    if (req.user.role === 'Patient') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const [patients] = await pool.execute(
      `SELECT u.id, u.name, u.email, u.phone, u.date_of_birth, 
       p.id as patient_id, p.emergency_contact, p.blood_group, p.allergies
       FROM users u
       INNER JOIN patients p ON u.id = p.user_id
       WHERE u.role = 'Patient'
       ORDER BY u.name`
    );

    res.json(patients);
  } catch (error) {
    console.error('Get patients error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getPatientById = async (req, res) => {
  try {
    const { id } = req.params;

    if (req.user.role === 'Patient' && req.user.id !== parseInt(id)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const [users] = await pool.execute(
      `SELECT u.id, u.name, u.email, u.phone, u.date_of_birth,
       p.id as patient_id, p.emergency_contact, p.blood_group, p.allergies
       FROM users u
       LEFT JOIN patients p ON u.id = p.user_id
       WHERE u.id = ? AND u.role = 'Patient'`,
      [id]
    );

    if (users.length === 0) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    res.json(users[0]);
  } catch (error) {
    console.error('Get patient error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getPatients, getPatientById };

