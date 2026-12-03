import dotenv from 'dotenv';
import axios from 'axios';
dotenv.config();

const ETSY_API_URL = 'https://openapi.etsy.com/v3/application';

const getEtsyHeaders = () => ({
  'x-api-key': `${process.env.ETSY_API_KEY}:${process.env.ETSY_SHARED_SECRET}`,
  'Authorization': `Bearer ${process.env.ETSY_ACCESS_TOKEN}`,
  'Content-Type': 'application/json'
});

try {
  const response = await axios.get(
    `${ETSY_API_URL}/shops/${process.env.ETSY_SHOP_ID}/shipping-profiles`,
    { headers: getEtsyHeaders() }
  );

  console.log('✅ Profils de livraison :');
  console.log(JSON.stringify(response.data, null, 2));

} catch (err) {
  console.log('❌ Status:', err.response?.status);
  console.log('❌ Data:', err.response?.data);
}