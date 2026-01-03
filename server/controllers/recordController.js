const pool = require('../config/database');
const cloudinary = require('../config/cloudinary');

const createRecord = async (req, res) => {
  try {
    if (req.user.role === 'Patient') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { patient_id, record_type, description, file_url, doctor_id } = req.body;

    if (!patient_id || !record_type) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const uploadUrl = file_url || 'https://via.placeholder.com/300';

    const [result] = await pool.execute(
      `INSERT INTO medical_records (patient_id, doctor_id, record_type, description, file_url)
       VALUES (?, ?, ?, ?, ?)`,
      [patient_id, doctor_id || req.user.id, record_type, description || null, uploadUrl]
    );

    const [record] = await pool.execute(
      `SELECT mr.*, u.name as doctor_name, p.name as patient_name
       FROM medical_records mr
       LEFT JOIN users u ON mr.doctor_id = u.id
       LEFT JOIN patients p ON mr.patient_id = p.id
       WHERE mr.id = ?`,
      [result.insertId]
    );

    res.status(201).json(record[0]);
  } catch (error) {
    console.error('Create record error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getRecords = async (req, res) => {
  try {
    let records;

    if (req.user.role === 'Patient') {
      const [patientRows] = await pool.execute(
        'SELECT id FROM patients WHERE user_id = ?',
        [req.user.id]
      );

      if (patientRows.length === 0) {
        return res.json([]);
      }

      const patientId = patientRows[0].id;

      [records] = await pool.execute(
        `SELECT mr.*, u.name as doctor_name, p.name as patient_name
         FROM medical_records mr
         LEFT JOIN users u ON mr.doctor_id = u.id
         LEFT JOIN patients p ON mr.patient_id = p.id
         WHERE mr.patient_id = ?
         ORDER BY mr.created_at DESC`,
        [patientId]
      );
    } else {
      [records] = await pool.execute(
        `SELECT mr.*, u.name as doctor_name, p.name as patient_name
         FROM medical_records mr
         LEFT JOIN users u ON mr.doctor_id = u.id
         LEFT JOIN patients p ON mr.patient_id = p.id
         ORDER BY mr.created_at DESC`
      );
    }

    res.json(records);
  } catch (error) {
    console.error('Get records error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { createRecord, getRecords };

