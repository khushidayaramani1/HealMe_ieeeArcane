const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const patientRoutes = require('./routes/patientRoutes');
const followupRoutes = require('./routes/followupRoutes');
const medicationRoutes = require('./routes/medicationRoutes');
const recordRoutes = require('./routes/recordRoutes');
const billingRoutes = require('./routes/billingRoutes');
const scheduleReminders = require('./utils/reminderScheduler');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth', authRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/followups', followupRoutes);
app.use('/api/medications', medicationRoutes);
app.use('/api/records', recordRoutes);
app.use('/api/billing', billingRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'HealMe API is running' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  scheduleReminders();
});

