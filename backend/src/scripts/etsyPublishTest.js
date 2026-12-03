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
  const response = await axios.post(
    `${ETSY_API_URL}/shops/${process.env.ETSY_SHOP_ID}/listings`,
    {
      quantity: 10,
      title: 'Test Listera - Produit de test',
      description: 'Ceci est un produit de test publié via Listera Web App.',
      price: 19.99,
      who_made: 'i_did',
      when_made: '2020_2026',
      taxonomy_id: 1,
      shipping_profile_id: Number(process.env.ETSY_SHIPPING_PROFILE_ID),
      readiness_state_id: Number(process.env.ETSY_READINESS_STATE_ID),
      state: 'draft',
    },
    { headers: getEtsyHeaders() }
  );

  console.log('✅ Produit publié sur Etsy !');
  console.log('Listing ID:', response.data.listing_id);
  console.log('Titre:', response.data.title);
  console.log('URL:', `https://www.etsy.com/listing/${response.data.listing_id}`);

} catch (err) {
  console.log('❌ Status:', err.response?.status);
  console.log('❌ Data:', err.response?.data);
  console.log('❌ Message:', err.message);
}