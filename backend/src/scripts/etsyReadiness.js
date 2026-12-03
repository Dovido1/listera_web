import dotenv from 'dotenv';
import axios from 'axios';
dotenv.config();

const ETSY_API_URL = 'https://openapi.etsy.com/v3/application';
const url = `${ETSY_API_URL}/shops/${process.env.ETSY_SHOP_ID}/readiness-state-definitions`;

const headers = {
  'x-api-key': `${process.env.ETSY_API_KEY}:${process.env.ETSY_SHARED_SECRET}`,
  'Authorization': `Bearer ${process.env.ETSY_ACCESS_TOKEN}`,
  'Content-Type': 'application/json'
};

try {
  // 1. On regarde d'abord s'il en existe déjà un
  const existing = await axios.get(url, { headers });

  if (existing.data.count > 0) {
    console.log('✅ État de préparation existant :');
    console.log(JSON.stringify(existing.data.results, null, 2));
  } else {
    // 2. Sinon on en crée un
    const created = await axios.post(
      url,
      {
        readiness_state: 'ready_to_ship',
        min_processing_time: 1,
        max_processing_time: 3,
        processing_time_unit: 'days'
      },
      { headers }
    );
    console.log('✅ État de préparation créé !');
    console.log('Readiness State ID:', created.data.readiness_state_id);
  }
} catch (err) {
  console.log('❌ Status:', err.response?.status);
  console.log('❌ Data:', err.response?.data);
  console.log('❌ Message:', err.message);
}