import dotenv from 'dotenv';
import axios from 'axios';
dotenv.config();

try {
  const response = await axios.post(
    'https://api.etsy.com/v3/public/oauth/token',
    {
      grant_type: 'refresh_token',
      client_id: process.env.ETSY_API_KEY,
      refresh_token: process.env.ETSY_REFRESH_TOKEN,
    },
    { headers: { 'Content-Type': 'application/json' } }
  );

  console.log('✅ Nouveau Access Token:', response.data.access_token);
  console.log('✅ Nouveau Refresh Token:', response.data.refresh_token);
  console.log('\nMets à jour ton .env avec ces valeurs !');

} catch (err) {
  console.log('❌ Status:', err.response?.status);
  console.log('❌ Data:', err.response?.data);
}