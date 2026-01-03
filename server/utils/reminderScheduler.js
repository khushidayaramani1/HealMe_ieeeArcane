const cron = require('node-cron');
const pool = require('../config/database');

const scheduleReminders = () => {
  cron.schedule('0 9 * * *', async () => {
    try {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowStr = tomorrow.toISOString().split('T')[0];

      const [followups] = await pool.execute(
        `SELECT f.*, u.email, u.name 
         FROM followups f
         INNER JOIN patients p ON f.patient_id = p.id
         INNER JOIN users u ON p.user_id = u.id
         WHERE f.appointment_date = ? AND f.status = 'Scheduled'`,
        [tomorrowStr]
      );

      for (const followup of followups) {
        console.log(`Reminder: ${followup.name} has a follow-up scheduled for tomorrow at ${followup.appointment_time}`);
      }
    } catch (error) {
      console.error('Error scheduling reminders:', error);
    }
  });

  console.log('Reminder scheduler initialized');
};

module.exports = scheduleReminders;

