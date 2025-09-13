const nodemailer = require('nodemailer');
const Task = require('../models/Task');
const User = require('../models/User');

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransporter({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_EMAIL,
      pass: process.env.SMTP_PASS
    }
  });
};

/**
 * Send reminder emails for tasks starting in 20 minutes
 */
const sendReminderEmails = async () => {
  try {
    if (!process.env.SMTP_EMAIL || !process.env.SMTP_PASS) {
      console.log('  Email service not configured - skipping reminder emails');
      return;
    }

    const now = new Date();
    const reminderTime = new Date(now.getTime() + 2 * 60 * 1000); // 20 minutes from now
    const reminderTimeEnd = new Date(now.getTime() + 3 * 60 * 1000); // 21 minutes from now

    // Find tasks that need reminders
    const tasksNeedingReminders = await Task.find({
      startTime: {
        $gte: reminderTime,
        $lt: reminderTimeEnd
      },
      reminderSent: false,
      status: { $in: ['pending', 'postponed'] }
    }).populate('userId', 'email name');

    if (tasksNeedingReminders.length === 0) {
      return;
    }

    console.log(` Sending ${tasksNeedingReminders.length} reminder email(s)...`);

    const transporter = createTransporter();

    for (const task of tasksNeedingReminders) {
      try {
        await sendTaskReminder(transporter, task);
        
        // Mark reminder as sent
        task.reminderSent = true;
        await task.save();
        
        console.log(` Reminder sent for task: ${task.title} to ${task.userId.email}`);
      } catch (emailError) {
        console.error(` Failed to send reminder for task ${task._id}:`, emailError.message);
      }
    }
  } catch (error) {
    console.error(' Error in sendReminderEmails:', error);
  }
};

/**
 * Send individual task reminder
 */
const sendTaskReminder = async (transporter, task) => {
  const user = task.userId;
  const startTime = task.startTime.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: true 
  });
  const endTime = task.endTime.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: true 
  });

  const mailOptions = {
    from: {
      name: 'TimeTable Manager',
      address: process.env.SMTP_EMAIL
    },
    to: user.email,
    subject: ` Reminder: ${task.title} starts in 20 minutes`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>Task Reminder</title>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f8fafc;
          }
          .container {
            background: white;
            border-radius: 8px;
            padding: 30px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
          }
          .task-card {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
          }
          .task-title {
            font-size: 24px;
            font-weight: bold;
            margin-bottom: 10px;
          }
          .task-details {
            font-size: 16px;
            opacity: 0.9;
          }
          .time-info {
            background: rgba(255,255,255,0.1);
            padding: 15px;
            border-radius: 6px;
            margin-top: 15px;
          }
          .footer {
            text-align: center;
            margin-top: 30px;
            font-size: 14px;
            color: #666;
          }
          .cta-button {
            display: inline-block;
            background: #3b82f6;
            color: white;
            padding: 12px 24px;
            text-decoration: none;
            border-radius: 6px;
            margin: 20px 0;
            font-weight: bold;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>⏰ Task Reminder</h1>
            <p>Hi ${user.name}, your scheduled task is starting soon!</p>
          </div>
          
          <div class="task-card">
            <div class="task-title">${task.title}</div>
            <div class="task-details">Subject: ${task.subject}</div>
            <div class="time-info">
              <strong>📅 Time:</strong> ${startTime} - ${endTime}<br>
              <strong>⏳ Starting in:</strong> ~20 minutes<br>
              <strong>📋 Status:</strong> ${task.status.charAt(0).toUpperCase() + task.status.slice(1)}
            </div>
          </div>
          
          <div style="text-align: center;">
            <a href="${process.env.CLIENT_URL || 'http://localhost:5173'}" class="cta-button">
              Open TimeTable Manager
            </a>
          </div>
          
          <div class="footer">
            <p>💡 <strong>Tip:</strong> Make sure you have all your materials ready!</p>
            <p>This reminder was automatically sent 20 minutes before your task start time.</p>
            <hr style="margin: 20px 0; border: none; border-top: 1px solid #eee;">
            <p style="font-size: 12px;">
              TimeTable & Task Management System<br>
              <a href="${process.env.CLIENT_URL || 'http://localhost:5173'}" style="color: #3b82f6;">Visit App</a>
            </p>
          </div>
        </div>
      </body>
      </html>
    `
  };

  await transporter.sendMail(mailOptions);
};

/**
 * Send test email to verify configuration
 */
const sendTestEmail = async (userEmail) => {
  try {
    const transporter = createTransporter();
    
    const testMailOptions = {
      from: {
        name: 'TimeTable Manager',
        address: process.env.SMTP_EMAIL
      },
      to: userEmail,
      subject: '✅ Email Configuration Test',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #3b82f6;">🎉 Email Service Working!</h2>
          <p>Congratulations! Your email configuration is working correctly.</p>
          <p>You'll now receive timely reminders for your scheduled tasks.</p>
          <hr>
          <p style="color: #666; font-size: 14px;">TimeTable & Task Management System</p>
        </div>
      `
    };
    
    await transporter.sendMail(testMailOptions);
    console.log(` Test email sent successfully to ${userEmail}`);
    return true;
  } catch (error) {
    console.error(' Test email failed:', error.message);
    return false;
  }
};

module.exports = {
  sendReminderEmails,
  sendTaskReminder,
  sendTestEmail
};