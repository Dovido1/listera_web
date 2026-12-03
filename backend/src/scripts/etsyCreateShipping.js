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
    `${ETSY_API_URL}/shops/${process.env.ETSY_SHOP_ID}/shipping-profiles`,
    {
      title: 'Livraison Standard',
      origin_country_iso: 'US',
      primary_cost: 5.00,
      secondary_cost: 2.00,
      min_processing_time: 1,
      max_processing_time: 3,
      processing_time_unit: 'business_days',
      destination_country_iso: 'US',
      origin_postal_code: '75201',
      min_delivery_days: 3,
      max_delivery_days: 7
    },
    { headers: getEtsyHeaders() }
  );

  console.log('✅ Profil de livraison créé !');
  console.log('Shipping Profile ID:', response.data.shipping_profile_id);
  console.log('Titre:', response.data.title);

} catch (err) {
  console.log('❌ Status:', err.response?.status);
  console.log('❌ Data:', err.response?.data);
  console.log('❌ Message:', err.message);
}