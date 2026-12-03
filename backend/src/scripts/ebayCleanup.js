import dotenv from 'dotenv';
import axios from 'axios';
dotenv.config();

const [sku, offerId] = process.argv.slice(2);
if (!sku || !offerId) {
  console.log('Usage : node src/scripts/ebayCleanup.js SKU OFFER_ID');
  process.exit(1);
}

const API = 'https://api.sandbox.ebay.com';
const headers = {
  Authorization: `Bearer ${process.env.EBAY_ACCESS_TOKEN}`,
  'Content-Type': 'application/json',
  'Content-Language': 'en-US',
  'X-EBAY-C-MARKETPLACE-ID': 'EBAY_US',
};

const step = async (name, fn) => {
  try {
    const r = await fn();
    console.log(`✅ ${name} — status ${r.status}`);
  } catch (err) {
    console.log(`❌ ${name} — status ${err.response?.status}`);
    console.log(JSON.stringify(err.response?.data, null, 2) || err.message);
  }
};

await step("Retrait de l'offre", () =>
  axios.post(`${API}/sell/inventory/v1/offer/${offerId}/withdraw`, {}, { headers })
);
await step("Suppression de l'offre", () =>
  axios.delete(`${API}/sell/inventory/v1/offer/${offerId}`, { headers })
);
await step("Suppression de l'article", () =>
  axios.delete(`${API}/sell/inventory/v1/inventory_item/${sku}`, { headers })
);