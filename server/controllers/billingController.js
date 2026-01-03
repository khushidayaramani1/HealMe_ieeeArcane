const pool = require('../config/database');

const getBilling = async (req, res) => {
  try {
    let bills;

    if (req.user.role === 'Patient') {
      const [patientRows] = await pool.execute(
        'SELECT id FROM patients WHERE user_id = ?',
        [req.user.id]
      );

      if (patientRows.length === 0) {
        return res.json([]);
      }

      const patientId = patientRows[0].id;

      [bills] = await pool.execute(
        `SELECT b.*, p.name as patient_name
         FROM bills b
         LEFT JOIN patients p ON b.patient_id = p.id
         WHERE b.patient_id = ?
         ORDER BY b.bill_date DESC`,
        [patientId]
      );
    } else {
      [bills] = await pool.execute(
        `SELECT b.*, p.name as patient_name
         FROM bills b
         LEFT JOIN patients p ON b.patient_id = p.id
         ORDER BY b.bill_date DESC`
      );
    }

    res.json(bills);
  } catch (error) {
    console.error('Get billing error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getBilling };

