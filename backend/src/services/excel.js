const ExcelJS = require('exceljs');
const fs = require('fs').promises;
const path = require('path');

class ExcelService {
  constructor() {
    this.filePath = process.env.EXCEL_FILE_PATH || path.resolve(__dirname, '../../data/registrations.xlsx');
    this.writeQueue = [];
    this.isWriting = false;
    this.columns = [
      { header: 'event_id', key: 'event_id', width: 10 },
      { header: 'event_name', key: 'event_name', width: 30 },
      { header: 'team_name', key: 'team_name', width: 20 },
      { header: 'college_name', key: 'college_name', width: 30 },
      { header: 'student1_name', key: 'student1_name', width: 20 },
      { header: 'student1_email', key: 'student1_email', width: 30 },
      { header: 'student1_phone', key: 'student1_phone', width: 15 },
      { header: 'student2_name', key: 'student2_name', width: 20 },
      { header: 'student2_email', key: 'student2_email', width: 30 },
      { header: 'student2_phone', key: 'student2_phone', width: 15 },
      { header: 'created_at', key: 'created_at', width: 20 }
    ];
    this.ensureDirectory();
  }

  async ensureDirectory() {
    const dir = path.dirname(this.filePath);
    try {
      await fs.access(dir);
    } catch {
      await fs.mkdir(dir, { recursive: true });
    }
  }

  async fileExists() {
    try {
      await fs.access(this.filePath);
      return true;
    } catch {
      return false;
    }
  }

  async createWorkbookWithHeaders() {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Registrations');

    worksheet.columns = this.columns;

    worksheet.getRow(1).font = { bold: true };
    
    return workbook;
  }

  ensureWorksheetColumns(worksheet) {
    worksheet.columns = this.columns;
    worksheet.getRow(1).font = { bold: true };
  }

  queueWrite(registration) {
    this.writeQueue.push(registration);
    
    if (!this.isWriting) {
      this.processQueue();
    }
  }

  async processQueue() {
    this.isWriting = true;
    
    while (this.writeQueue.length > 0) {
      const registration = this.writeQueue.shift();
      
      try {
        await this.writeRegistration(registration);
        console.log(`Excel entry added for team: ${registration.team_name}`);
      } catch (error) {
        console.error('Excel write error:', error.message);
        
        // Handle retries
        registration.retryCount = (registration.retryCount || 0) + 1;
        if (registration.retryCount <= 3) {
          console.log(`Re-queuing for retry (${registration.retryCount}/3)`);
          this.writeQueue.push(registration);
          await this.sleep(1000 * registration.retryCount);
        } else {
          console.error(`Max retries reached for team: ${registration.team_name}. Entry lost.`);
        }
      }
    }
    
    this.isWriting = false;
  }

  async writeRegistration(registration) {
    let workbook;
    let worksheet;

    if (await this.fileExists()) {
      workbook = new ExcelJS.Workbook();
      await workbook.xlsx.readFile(this.filePath);
      worksheet = workbook.getWorksheet('Registrations');

      if (!worksheet) {
        worksheet = workbook.addWorksheet('Registrations');
      }

      this.ensureWorksheetColumns(worksheet);
    } else {
      workbook = await this.createWorkbookWithHeaders();
      worksheet = workbook.getWorksheet('Registrations');
    }

    const row = {
      event_id: registration.event_id,
      event_name: registration.event_name || '',
      team_name: registration.team_name,
      college_name: registration.college_name || '',
      student1_name: registration.students[0].name,
      student1_email: registration.students[0].email,
      student1_phone: registration.students[0].phone,
      student2_name: registration.students[1].name,
      student2_email: registration.students[1].email,
      student2_phone: registration.students[1].phone,
      created_at: (registration.created_at ? new Date(registration.created_at) : new Date()).toISOString()
    };

    worksheet.addRow(row);
    await workbook.xlsx.writeFile(this.filePath);
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

module.exports = new ExcelService();
