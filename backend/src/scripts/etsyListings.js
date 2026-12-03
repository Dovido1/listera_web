import dotenv from 'dotenv';
import axios from 'axios';
dotenv.config();

const ETSY_API_URL = 'https://openapi.etsy.com/v3/application';

const headers = {
  'x-api-key': `${process.env.ETSY_API_KEY}:${process.env.ETSY_SHARED_SECRET}`,
  'Authorization': `Bearer ${process.env.ETSY_ACCESS_TOKEN}`,
};

try {
  const response = await axios.get(
    `${ETSY_API_URL}/shops/${process.env.ETSY_SHOP_ID}/listings`,
    { headers, params: { state: 'draft', includes: 'Images', limit: 25 } }
  );

  console.log(`✅ ${response.data.count} brouillon(s) dans la boutique\n`);
  for (const l of response.data.results) {
    console.log('Listing ID :', l.listing_id);
    console.log('Titre      :', l.title);
    console.log('État       :', l.state);
    console.log('Quantité   :', l.quantity);
    console.log('Images     :', l.images?.length ?? 0);
    console.log('---');
  }
} catch (err) {
  console.log('❌ Status:', err.response?.status);
  console.log('❌ Data:', err.response?.data);
  console.log('❌ Message:', err.message);
}