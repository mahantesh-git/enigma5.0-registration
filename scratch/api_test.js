const axios = require('axios');
require('dotenv').config({ path: './backend/.env' });

const API_BASE = 'http://localhost:5000/api/admin';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASS = process.env.ADMIN_PASS;
const ADMIN_SECRET = process.env.ADMIN_SECRET;

async function testFeatures() {
  console.log('--- COMMAND CENTER API VALIDATION ---');
  
  try {
    // 1. Test Login
    console.log('[1/4] Testing Authentication...');
    const loginRes = await axios.post(`${API_BASE}/login`, {
      email: ADMIN_EMAIL,
      password: ADMIN_PASS,
      masterKey: ADMIN_SECRET
    });
    console.log('✅ Auth Successful');

    // 2. Test Fetch Data
    console.log('[2/4] Testing Data Retrieval...');
    const dataRes = await axios.get(`${API_BASE}/registrations`);
    console.log(`✅ Data Fetched: ${dataRes.data.length} records found`);

    // 3. Test Excel Export (Binary check)
    console.log('[3/4] Testing Excel Generation...');
    const excelRes = await axios.get(`${API_BASE}/export/excel`, { responseType: 'arraybuffer' });
    console.log(`✅ Excel Workbook Generated: ${excelRes.data.byteLength} bytes`);

    // 4. Test Drive Sync
    console.log('[4/4] Testing Google Drive Uplink...');
    const driveRes = await axios.post(`${API_BASE}/export/drive`);
    console.log(`✅ Drive Sync Triggered: ${driveRes.data.fileName}`);

    console.log('\n--- ALL SYSTEMS OPERATIONAL ---');
  } catch (err) {
    console.error('\n❌ VALIDATION FAILED');
    if (err.response) {
      console.error(`Status: ${err.response.status}`);
      console.error('Data:', JSON.stringify(err.response.data, null, 2));
    } else {
      console.error('Error:', err.message);
    }
  }
}

testFeatures();
