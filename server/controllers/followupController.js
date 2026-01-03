const pool = require('../config/database');

const createFollowup = async (req, res) => {
  try {
    if (req.user.role === 'Patient') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { patient_id, appointment_date, appointment_time, reason, notes, doctor_id } = req.body;

    if (!patient_id || !appointment_date || !appointment_time) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const [result] = await pool.execute(
      `INSERT INTO followups (patient_id, doctor_id, appointment_date, appointment_time, reason, notes, status)
       VALUES (?, ?, ?, ?, ?, ?, 'Scheduled')`,
      [patient_id, doctor_id || req.user.id, appointment_date, appointment_time, reason || null, notes || null]
    );

    const [followup] = await pool.execute(
      `SELECT f.*, u.name as doctor_name, p.name as patient_name
       FROM followups f
       LEFT JOIN users u ON f.doctor_id = u.id
       LEFT JOIN patients p ON f.patient_id = p.id
       WHERE f.id = ?`,
      [result.insertId]
    );

    res.status(201).json(followup[0]);
  } catch (error) {
    console.error('Create followup error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getFollowups = async (req, res) => {
  try {
    let followups;

    if (req.user.role === 'Patient') {
      const [patientRows] = await pool.execute(
        'SELECT id FROM patients WHERE user_id = ?',
        [req.user.id]
      );

      if (patientRows.length === 0) {
        return res.json([]);
      }

      const patientId = patientRows[0].id;

      [followups] = await pool.execute(
        `SELECT f.*, u.name as doctor_name, p.name as patient_name
         FROM followups f
         LEFT JOIN users u ON f.doctor_id = u.id
         LEFT JOIN patients p ON f.patient_id = p.id
         WHERE f.patient_id = ?
         ORDER BY f.appointment_date DESC, f.appointment_time DESC`,
        [patientId]
      );
    } else {
      [followups] = await pool.execute(
        `SELECT f.*, u.name as doctor_name, p.name as patient_name
         FROM followups f
         LEFT JOIN users u ON f.doctor_id = u.id
         LEFT JOIN patients p ON f.patient_id = p.id
         ORDER BY f.appointment_date DESC, f.appointment_time DESC`
      );
    }

    res.json(followups);
  } catch (error) {
    console.error('Get followups error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const updateFollowup = async (req, res) => {
  try {
    const { id } = req.params;
    const { appointment_date, appointment_time, reason, notes, status } = req.body;

    if (req.user.role === 'Patient') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const updateFields = [];
    const values = [];

    if (appointment_date) {
      updateFields.push('appointment_date = ?');
      values.push(appointment_date);
    }
    if (appointment_time) {
      updateFields.push('appointment_time = ?');
      values.push(appointment_time);
    }
    if (reason !== undefined) {
      updateFields.push('reason = ?');
      values.push(reason);
    }
    if (notes !== undefined) {
      updateFields.push('notes = ?');
      values.push(notes);
    }
    if (status) {
      updateFields.push('status = ?');
      values.push(status);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({ message: 'No fields to update' });
    }

    values.push(id);

    await pool.execute(
      `UPDATE followups SET ${updateFields.join(', ')} WHERE id = ?`,
      values
    );

    const [followup] = await pool.execute(
      `SELECT f.*, u.name as doctor_name, p.name as patient_name
       FROM followups f
       LEFT JOIN users u ON f.doctor_id = u.id
       LEFT JOIN patients p ON f.patient_id = p.id
       WHERE f.id = ?`,
      [id]
    );

    res.json(followup[0]);
  } catch (error) {
    console.error('Update followup error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { createFollowup, getFollowups, updateFollowup };

