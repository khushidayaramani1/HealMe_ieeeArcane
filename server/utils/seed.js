const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

console.log("ENV CHECK:", {
  DB_HOST: process.env.DB_HOST,
  DB_USER: process.env.DB_USER,
  DB_PASSWORD: process.env.DB_PASSWORD,
  DB_NAME: process.env.DB_NAME
});

const pool = require('../config/database');
const bcrypt = require('bcryptjs');

const seedDatabase = async () => {
  try {
    const hashedPassword = await bcrypt.hash('password123', 10);

    // Clear existing data (order matters due to FK constraints)
    await pool.execute('DELETE FROM bills');
    await pool.execute('DELETE FROM medical_records');
    await pool.execute('DELETE FROM medications');
    await pool.execute('DELETE FROM followups');
    await pool.execute('DELETE FROM patients');
    await pool.execute('DELETE FROM users');

    // Insert admin
    await pool.execute(
      'INSERT INTO users (name, email, password, role, phone) VALUES (?, ?, ?, ?, ?)',
      ['Admin User', 'admin@healme.com', hashedPassword, 'Admin', '1234567890']
    );

    // Insert doctor
    const [doctorResult] = await pool.execute(
      'INSERT INTO users (name, email, password, role, phone, specialization) VALUES (?, ?, ?, ?, ?, ?)',
      ['Dr. Sarah Johnson', 'doctor@healme.com', hashedPassword, 'Doctor', '1234567891', 'Cardiology']
    );

    const doctorId = doctorResult.insertId;

    // Insert patients (users)
    const [patient1Result] = await pool.execute(
      'INSERT INTO users (name, email, password, role, phone, date_of_birth) VALUES (?, ?, ?, ?, ?, ?)',
      ['John Doe', 'patient@healme.com', hashedPassword, 'Patient', '1234567892', '1990-05-15']
    );

    const [patient2Result] = await pool.execute(
      'INSERT INTO users (name, email, password, role, phone, date_of_birth) VALUES (?, ?, ?, ?, ?, ?)',
      ['Jane Smith', 'jane@healme.com', hashedPassword, 'Patient', '1234567893', '1985-08-20']
    );

    const patient1UserId = patient1Result.insertId;
    const patient2UserId = patient2Result.insertId;

    // Insert patients table records
    await pool.execute(
      'INSERT INTO patients (user_id, name, email, phone, date_of_birth, blood_group, allergies) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [patient1UserId, 'John Doe', 'patient@healme.com', '1234567892', '1990-05-15', 'O+', 'Penicillin']
    );

    await pool.execute(
      'INSERT INTO patients (user_id, name, email, phone, date_of_birth, blood_group) VALUES (?, ?, ?, ?, ?, ?)',
      [patient2UserId, 'Jane Smith', 'jane@healme.com', '1234567893', '1985-08-20', 'A+']
    );

    // Fetch patient IDs
    const [patient1Row] = await pool.execute(
      'SELECT id FROM patients WHERE user_id = ?',
      [patient1UserId]
    );
    const [patient2Row] = await pool.execute(
      'SELECT id FROM patients WHERE user_id = ?',
      [patient2UserId]
    );

    const patient1Id = patient1Row[0].id;
    const patient2Id = patient2Row[0].id;

    // Dates
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);

    // Follow-ups
    await pool.execute(
      'INSERT INTO followups (patient_id, doctor_id, appointment_date, appointment_time, reason, status) VALUES (?, ?, ?, ?, ?, ?)',
      [patient1Id, doctorId, tomorrow.toISOString().split('T')[0], '10:00:00', 'Post-surgery checkup', 'Scheduled']
    );

    await pool.execute(
      'INSERT INTO followups (patient_id, doctor_id, appointment_date, appointment_time, reason, status) VALUES (?, ?, ?, ?, ?, ?)',
      [patient2Id, doctorId, nextWeek.toISOString().split('T')[0], '14:30:00', 'Medication review', 'Scheduled']
    );

    // Medications
    await pool.execute(
      'INSERT INTO medications (patient_id, doctor_id, medication_name, dosage, frequency, duration, instructions, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [patient1Id, doctorId, 'Amoxicillin', '500mg', 'Twice daily', '7 days', 'Take with food', 'Active']
    );

    await pool.execute(
      'INSERT INTO medications (patient_id, doctor_id, medication_name, dosage, frequency, duration, instructions, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [patient2Id, doctorId, 'Metformin', '500mg', 'Once daily', '30 days', 'Take in the morning', 'Active']
    );

    // Medical records
    await pool.execute(
      'INSERT INTO medical_records (patient_id, doctor_id, record_type, description, file_url) VALUES (?, ?, ?, ?, ?)',
      [patient1Id, doctorId, 'Lab Report', 'Blood test results', 'https://via.placeholder.com/300']
    );

    await pool.execute(
      'INSERT INTO medical_records (patient_id, doctor_id, record_type, description, file_url) VALUES (?, ?, ?, ?, ?)',
      [patient2Id, doctorId, 'X-Ray', 'Chest X-Ray', 'https://via.placeholder.com/300']
    );

    // Bills
    await pool.execute(
      'INSERT INTO bills (patient_id, bill_date, service_type, amount, status, due_date) VALUES (?, ?, ?, ?, ?, ?)',
      [patient1Id, new Date().toISOString().split('T')[0], 'Consultation', 500.00, 'Pending', nextWeek.toISOString().split('T')[0]]
    );

    await pool.execute(
      'INSERT INTO bills (patient_id, bill_date, service_type, amount, status, due_date) VALUES (?, ?, ?, ?, ?, ?)',
      [patient2Id, new Date().toISOString().split('T')[0], 'Lab Test', 300.00, 'Paid', new Date().toISOString().split('T')[0]]
    );

    console.log('\n✅ Database seeded successfully!\n');
    console.log('Test Accounts:');
    console.log('Admin   → admin@healme.com / password123');
    console.log('Doctor  → doctor@healme.com / password123');
    console.log('Patient → patient@healme.com / password123');
    console.log('Patient → jane@healme.com / password123');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Seeding error:\n', error);
    process.exit(1);
  }
};

seedDatabase();
