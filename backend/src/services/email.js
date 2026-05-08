const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
    
    this.retryQueue = [];
    this.isProcessing = false;
    this.maxRetries = 3;
    this.retryDelay = 5000; // 5 seconds
  }

  async sendConfirmation(student, teamName, eventName, partnerName) {
    const discordUrl = process.env.DISCORD_INVITE_URL || 'https://discord.gg/vaKmZKP6Yd';
    const path = require('path');
    
    const mailOptions = {
      from: `ENIGMA 5.0 <${process.env.SMTP_USER}>`,
      to: student.email,
      subject: `[CONFIRMED] Registration for ${eventName}`,
      html: `
        <div style="background-color: #121212; color: #fdfaf3; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 40px; border-radius: 8px; border: 1px solid #c0a080;">
          <h2 style="color: #c0a080; text-transform: uppercase; letter-spacing: 2px; border-bottom: 1px solid #c0a080; padding-bottom: 10px;">Registration Successful</h2>
          <p>Greetings, <strong>${student.name}</strong>.</p>
          <p>Your tactical deployment for <strong>${eventName}</strong> has been officially logged in our system.</p>
          
          <div style="background-color: #1a1a1a; padding: 20px; border-left: 4px solid #c0a080; margin: 20px 0;">
            <p style="margin: 0; font-size: 14px; color: #9a9a9a; text-transform: uppercase; letter-spacing: 1px;">Assignment Details</p>
            <p style="margin: 10px 0 0 0; font-size: 18px;"><strong>TEAM:</strong> ${teamName}</p>
            <p style="margin: 5px 0 0 0; font-size: 14px; color: #c0a080;"><strong>PARTNER:</strong> ${partnerName}</p>
          </div>

          <p>To coordinate with the Enigma team and receive updates, join the official <strong>ENIGMA 5.0</strong> Discord server:</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${discordUrl}" style="background-color: #c0a080; color: #121212; padding: 12px 30px; text-decoration: none; font-weight: bold; border-radius: 4px; text-transform: uppercase; letter-spacing: 1px; display: inline-block;">Join Discord Server</a>
          </div>

          <p style="font-size: 12px; color: #9a9a9a; margin-top: 40px; border-top: 1px solid #333; pt: 20px;">
            This is an automated transmission. Do not reply to this address.
          </p>
        </div>
      `,
      attachments: []
    };

    if (eventName === 'Campus Monopoly') {
      mailOptions.attachments.push({
        filename: 'campus_monopoly.pptx',
        path: path.join(__dirname, '../data/campus_monopoly.pptx')
      });
    } else if (eventName === 'Tech Courtroom') {
      mailOptions.attachments.push({
        filename: 'tech courtroom.pptx',
        path: path.join(__dirname, '../data/tech courtroom.pptx')
      });
    } else if (eventName === 'End 2 Start') {
      mailOptions.attachments.push({
        filename: 'end 2 start.pptx',
        path: path.join(__dirname, '../data/end 2 start.pptx')
      });
    }

    try {
      await this.transporter.sendMail(mailOptions);
      console.log(`Email sent to ${student.email}`);
      return { success: true };
    } catch (error) {
      console.error(`Email failed for ${student.email}:`, error.message);
      this.queueForRetry(mailOptions, 0);
      return { success: false, error: error.message };
    }
  }

  queueForRetry(mailOptions, retryCount) {
    this.retryQueue.push({
      mailOptions,
      retryCount,
      nextAttempt: Date.now() + this.retryDelay
    });
    
    if (!this.isProcessing) {
      this.processRetryQueue();
    }
  }

  async processRetryQueue() {
    this.isProcessing = true;
    
    while (this.retryQueue.length > 0) {
      const now = Date.now();
      const item = this.retryQueue[0];
      
      if (item.nextAttempt > now) {
        await this.sleep(item.nextAttempt - now);
      }
      
      this.retryQueue.shift();
      
      try {
        await this.transporter.sendMail(item.mailOptions);
        console.log(`Retry successful for ${item.mailOptions.to}`);
      } catch (error) {
        console.error(`Retry failed for ${item.mailOptions.to}:`, error.message);
        
        if (item.retryCount < this.maxRetries - 1) {
          this.queueForRetry(item.mailOptions, item.retryCount + 1);
        } else {
          console.error(`Max retries reached for ${item.mailOptions.to}. Email not sent.`);
        }
      }
    }
    
    this.isProcessing = false;
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async sendBulkConfirmation(students, teamName, eventName) {
    const results = [];
    
    for (let i = 0; i < students.length; i++) {
      const student = students[i];
      const partner = students[i === 0 ? 1 : 0]; // Assumes 2 students per team
      const result = await this.sendConfirmation(student, teamName, eventName, partner.name);
      results.push({ email: student.email, ...result });
    }
    
    return results;
  }
}

module.exports = new EmailService();
