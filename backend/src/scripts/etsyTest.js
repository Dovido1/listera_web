import dotenv from 'dotenv';
import axios from 'axios';
dotenv.config();

const ETSY_API_URL = 'https://openapi.etsy.com/v3/application';
const etsyHeaders = {
  'x-api-key': `${process.env.ETSY_API_KEY}:${process.env.ETSY_SHARED_SECRET}`,
  'Authorization': `Bearer ${process.env.ETSY_ACCESS_TOKEN}`,
  'Content-Type': 'application/json'
};

try {
  const response = await axios.get(
    `${ETSY_API_URL}/shops/${process.env.ETSY_SHOP_ID}`,
    { headers: etsyHeaders }
  );
  console.log('✅ Boutique Etsy tcrouvée !');
  console.log('Nom:', response.data.shop_name);
  console.log('Shop ID:', response.data.shop_id);
  console.log('Statut:', response.data.state);
} catch (err) {
  console.log('❌ Status:', err.response?.status);
  console.log('❌ Data:', err.response?.data);
  console.log('❌ Message:', err.message);
}