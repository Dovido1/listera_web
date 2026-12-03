import dotenv from 'dotenv';
import axios from 'axios';
dotenv.config();

const apiKey = process.env.ETSY_API_KEY;
const sharedSecret = process.env.ETSY_SHARED_SECRET;
const accessToken = process.env.ETSY_ACCESS_TOKEN;

try {
  const response = await axios.get(
    'https://openapi.etsy.com/v3/application/users/me',
    {
      headers: {
        'x-api-key': `${apiKey}:${sharedSecret}`,
        'Authorization': `Bearer ${accessToken}`
      }
    }
  );
  console.log('✅ Résultat:', JSON.stringify(response.data, null, 2));
} catch (err) {
  console.log('❌ Status:', err.response?.status);
  console.log('❌ Data:', err.response?.data);
  console.log('❌ Message:', err.message);
}