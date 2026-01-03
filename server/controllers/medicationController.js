const pool = require('../config/database');

const createMedication = async (req, res) => {
  try {
    if (req.user.role === 'Patient') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { patient_id, medication_name, dosage, frequency, duration, instructions, doctor_id } = req.body;

    if (!patient_id || !medication_name || !dosage || !frequency) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const [result] = await pool.execute(
      `INSERT INTO medications (patient_id, doctor_id, medication_name, dosage, frequency, duration, instructions, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'Active')`,
      [patient_id, doctor_id || req.user.id, medication_name, dosage, frequency, duration || null, instructions || null]
    );

    const [medication] = await pool.execute(
      `SELECT m.*, u.name as doctor_name, p.name as patient_name
       FROM medications m
       LEFT JOIN users u ON m.doctor_id = u.id
       LEFT JOIN patients p ON m.patient_id = p.id
       WHERE m.id = ?`,
      [result.insertId]
    );

    res.status(201).json(medication[0]);
  } catch (error) {
    console.error('Create medication error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getMedications = async (req, res) => {
  try {
    let medications;

    if (req.user.role === 'Patient') {
      const [patientRows] = await pool.execute(
        'SELECT id FROM patients WHERE user_id = ?',
        [req.user.id]
      );

      if (patientRows.length === 0) {
        return res.json([]);
      }

      const patientId = patientRows[0].id;

      [medications] = await pool.execute(
        `SELECT m.*, u.name as doctor_name, p.name as patient_name
         FROM medications m
         LEFT JOIN users u ON m.doctor_id = u.id
         LEFT JOIN patients p ON m.patient_id = p.id
         WHERE m.patient_id = ?
         ORDER BY m.created_at DESC`,
        [patientId]
      );
    } else {
      [medications] = await pool.execute(
        `SELECT m.*, u.name as doctor_name, p.name as patient_name
         FROM medications m
         LEFT JOIN users u ON m.doctor_id = u.id
         LEFT JOIN patients p ON m.patient_id = p.id
         ORDER BY m.created_at DESC`
      );
    }

    res.json(medications);
  } catch (error) {
    console.error('Get medications error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { createMedication, getMedications };

