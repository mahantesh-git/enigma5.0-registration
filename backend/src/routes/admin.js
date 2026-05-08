const express = require('express');
const router = express.Router();
const ExcelJS = require('exceljs');
const { google } = require('googleapis');
const path = require('path');
const fs = require('fs');
const Registration = require('../models/Registration');
const { events } = require('../config/events');

const GOOGLE_DRIVE_FOLDER_ID = process.env.GOOGLE_DRIVE_FOLDER_ID;
const GOOGLE_SHEET_ID = process.env.GOOGLE_SHEET_ID;

// Helper: get absolute path to Google Credentials
function getCredentialsPath() {
  const envPath = process.env.GOOGLE_CREDENTIALS_PATH || 'google-credentials.json';
  let finalPath = path.resolve(__dirname, '../../', envPath);
  
  if (!fs.existsSync(finalPath)) {
    // Try with .json extension if not already there
    if (!finalPath.endsWith('.json') && fs.existsSync(finalPath + '.json')) {
      finalPath += '.json';
    } else if (fs.existsSync(finalPath + '.json')) {
      finalPath += '.json';
    }
  }
  
  return finalPath;
}

// POST /api/admin/login - verify credentials
router.post('/login', (req, res) => {
  const { email, password, masterKey } = req.body;
  
  const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
  const ADMIN_PASS = process.env.ADMIN_PASS;
  const ADMIN_SECRET = process.env.ADMIN_SECRET;

  if (!ADMIN_EMAIL || !ADMIN_PASS || !ADMIN_SECRET) {
    return res.status(500).json({ error: 'SERVER_CONFIGURATION_ERROR: MISSING_ADMIN_ENV' });
  }

  if (email === ADMIN_EMAIL && password === ADMIN_PASS && masterKey === ADMIN_SECRET) {
    return res.json({ success: true, token: ADMIN_SECRET });
  }
  res.status(401).json({ error: 'AUTHENTICATION FAILED: INVALID CREDENTIALS' });
});

// Simple token auth middleware
function adminAuth(req, res, next) {
  const ADMIN_SECRET = process.env.ADMIN_SECRET;
  const token = req.headers['x-admin-token'];
  if (!token || token !== ADMIN_SECRET) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

// Helper: build Google Drive auth client (used for file management)
function getDriveClient() {
  const credPath = getCredentialsPath();
  if (!fs.existsSync(credPath)) {
    throw new Error(`Google Credentials file not found at: ${credPath}`);
  }

  const creds = JSON.parse(fs.readFileSync(credPath, 'utf-8'));
  const auth = new google.auth.GoogleAuth({
    credentials: creds,
    scopes: ['https://www.googleapis.com/auth/drive'],
  });
  return google.drive({ version: 'v3', auth });
}

// Helper: build an ExcelJS workbook from registrations
async function buildWorkbook(registrations) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'CLG Event Platform';

  // Group by event
  const byEvent = {};
  for (const reg of registrations) {
    const key = reg.event_name || `Event ${reg.event_id}`;
    if (!byEvent[key]) byEvent[key] = [];
    byEvent[key].push(reg);
  }

  const sheetNames = Object.keys(byEvent);
  if (sheetNames.length === 0) {
    // Create one empty sheet
    const ws = workbook.addWorksheet('All Registrations');
    ws.addRow(['No registrations found']);
    return workbook;
  }

  for (const eventName of sheetNames) {
    const safeName = eventName.replace(/[*?:\\/\[\]]/g, '').slice(0, 31);
    const ws = workbook.addWorksheet(safeName);

    // Header row style
    ws.columns = [
      { header: '#', key: 'num', width: 5 },
      { header: 'Team Name', key: 'team', width: 22 },
      { header: 'College', key: 'college', width: 25 },
      { header: 'Student 1 Name', key: 's1name', width: 22 },
      { header: 'Student 1 Email', key: 's1email', width: 28 },
      { header: 'Student 1 Phone', key: 's1phone', width: 16 },
      { header: 'Student 2 Name', key: 's2name', width: 22 },
      { header: 'Student 2 Email', key: 's2email', width: 28 },
      { header: 'Student 2 Phone', key: 's2phone', width: 16 },
      { header: 'Registered At', key: 'date', width: 20 },
    ];

    // Style header
    ws.getRow(1).eachCell(cell => {
      cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFB04820' } };
      cell.alignment = { horizontal: 'center', vertical: 'middle' };
    });
    ws.getRow(1).height = 20;

    byEvent[eventName].forEach((reg, idx) => {
      const s1 = reg.students[0] || {};
      const s2 = reg.students[1] || {};
      const row = ws.addRow({
        num: idx + 1,
        team: reg.team_name,
        college: reg.college_name || '',
        s1name: s1.name || '',
        s1email: s1.email || '',
        s1phone: s1.phone || '',
        s2name: s2.name || '',
        s2email: s2.email || '',
        s2phone: s2.phone || '',
        date: reg.created_at ? new Date(reg.created_at).toLocaleString('en-IN') : '',
      });
      if (idx % 2 === 1) {
        row.eachCell(cell => {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF5EDE5' } };
        });
      }
    });
  }

  return workbook;
}

// GET /api/admin/registrations - fetch all registrations
router.get('/registrations', adminAuth, async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.event_id) {
      filter.event_id = Number(req.query.event_id);
    }
    const registrations = await Registration.find(filter).sort({ created_at: -1 }).lean();
    const total = await Registration.countDocuments(filter);
    res.json({ registrations, total, events });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/export/excel - download Excel file
router.get('/export/excel', adminAuth, async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.event_id) filter.event_id = Number(req.query.event_id);

    const registrations = await Registration.find(filter).sort({ created_at: -1 }).lean();
    const workbook = await buildWorkbook(registrations);

    const filename = `registrations_${Date.now()}.xlsx`;
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');

    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/export/drive - sync to a SPECIFIC Google Sheet
router.post('/export/drive', adminAuth, async (req, res, next) => {
  try {
    const GOOGLE_SHEET_ID = process.env.GOOGLE_SHEET_ID;
    if (!GOOGLE_SHEET_ID) {
      return res.status(500).json({ 
        error: 'SHEET_ID_MISSING', 
        details: 'Please create a Google Sheet, share it with the service account, and add GOOGLE_SHEET_ID to your .env file.' 
      });
    }

    const filter = {};
    if (req.query.event_id) filter.event_id = Number(req.query.event_id);
    const registrations = await Registration.find(filter).sort({ created_at: -1 }).lean();

    const credPath = getCredentialsPath();
    const auth = new google.auth.GoogleAuth({
      keyFile: credPath,
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    const sheets = google.sheets({ version: 'v4', auth });

    // 1. Prepare Data
    const rows = [
      ['#', 'Event', 'Team Name', 'College', 'Student 1', 'Email 1', 'Phone 1', 'Student 2', 'Email 2', 'Phone 2', 'Timestamp']
    ];

    registrations.forEach((reg, idx) => {
      const s1 = reg.students[0] || {};
      const s2 = reg.students[1] || {};
      rows.push([
        idx + 1,
        reg.event_name || reg.event_id,
        reg.team_name,
        reg.college_name || '',
        s1.name || '',
        s1.email || '',
        s1.phone || '',
        s2.name || '',
        s2.email || '',
        s2.phone || '',
        reg.created_at ? new Date(reg.created_at).toLocaleString('en-IN') : ''
      ]);
    });

    // 2. Clear and Update the Sheet
    await sheets.spreadsheets.values.clear({
      spreadsheetId: GOOGLE_SHEET_ID,
      range: 'Sheet1!A1:Z1000'
    });

    await sheets.spreadsheets.values.update({
      spreadsheetId: GOOGLE_SHEET_ID,
      range: 'Sheet1!A1',
      valueInputOption: 'RAW',
      requestBody: { values: rows }
    });

    // 3. Formatting
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId: GOOGLE_SHEET_ID,
      requestBody: {
        requests: [
          {
            repeatCell: {
              range: { sheetId: 0, startRowIndex: 0, endRowIndex: 1 },
              cell: {
                userEnteredFormat: {
                  backgroundColor: { red: 0.1, green: 0.1, blue: 0.1 }, 
                  textFormat: { bold: true, foregroundColor: { red: 1, green: 0.84, blue: 0 }, fontSize: 10 },
                  horizontalAlignment: 'CENTER'
                }
              },
              fields: 'userEnteredFormat(backgroundColor,textFormat,horizontalAlignment)'
            }
          }
        ]
      }
    });

    res.json({
      message: 'Intel Uplink Successful: Data Refreshed',
      fileName: 'Live Intel Sync',
      viewUrl: `https://docs.google.com/spreadsheets/d/${GOOGLE_SHEET_ID}/edit`
    });

  } catch (err) {
    console.error('Sheets sync error:', err.message);
    res.status(500).json({ 
      error: 'SHEETS_SYNC_FAILED', 
      details: err.message 
    });
  }
});

// POST /api/admin/nuclear-reset - wipe all registrations
router.post('/nuclear-reset', async (req, res) => {
  const { password, masterKey } = req.body;
  const ADMIN_PASS = process.env.ADMIN_PASS;
  const ADMIN_SECRET = process.env.ADMIN_SECRET;

  if (password === ADMIN_PASS && masterKey === ADMIN_SECRET) {
    try {
      await Registration.deleteMany({});
      
      // Also clear the Google Sheet if configured
      const GOOGLE_SHEET_ID = process.env.GOOGLE_SHEET_ID;
      if (GOOGLE_SHEET_ID) {
        const credPath = getCredentialsPath();
        const auth = new google.auth.GoogleAuth({
          keyFile: credPath,
          scopes: ['https://www.googleapis.com/auth/spreadsheets'],
        });
        const sheets = google.sheets({ version: 'v4', auth });
        
        await sheets.spreadsheets.values.clear({
          spreadsheetId: GOOGLE_SHEET_ID,
          range: 'Sheet1!A2:Z1000' // Keep the header, clear data
        });
      }

      res.json({ success: true, message: 'TOTAL ERASE COMPLETE: DATABASE AND UPLINK PURGED' });
    } catch (err) {
      res.status(500).json({ error: 'RESET FAILED', details: err.message });
    }
  } else {
    res.status(401).json({ error: 'AUTHORIZATION DENIED: INVALID KEYS' });
  }
});

module.exports = router;
