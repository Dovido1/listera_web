import dotenv from 'dotenv';
import axios from 'axios';
dotenv.config();

const headers = {
  'x-api-key': `${process.env.ETSY_API_KEY}:${process.env.ETSY_SHARED_SECRET}`,
  'Authorization': `Bearer ${process.env.ETSY_ACCESS_TOKEN}`,
};

try {
  const response = await axios.get(
    `https://openapi.etsy.com/v3/application/shops/${process.env.ETSY_SHOP_ID}/listings`,
    { headers, params: { state: 'draft', limit: 25 } }
  );

  console.log(`${response.data.count} brouillon(s)\n`);
  for (const l of response.data.results) {
    const marque = l.listing_id === 4625815170 ? '  <-- coque téléphone' : '';
    console.log(`${l.listing_id} | quantité Etsy : ${l.quantity} | ${l.title}${marque}`);
  }
} catch (err) {
  console.log('❌ Status:', err.response?.status);
  console.log('❌ Data:', err.response?.data);
  console.log('❌ Message:', err.message);
}