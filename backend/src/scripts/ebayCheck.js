import dotenv from 'dotenv';
import axios from 'axios';
dotenv.config();

const API = 'https://api.sandbox.ebay.com';
const headers = {
  Authorization: `Bearer ${process.env.EBAY_ACCESS_TOKEN}`,
  'Content-Type': 'application/json',
  'Content-Language': 'en-US',
  'X-EBAY-C-MARKETPLACE-ID': 'EBAY_US',
};

try {
  const items = await axios.get(`${API}/sell/inventory/v1/inventory_item`, {
    headers,
    params: { limit: 10 },
  });

  const list = items.data.inventoryItems || [];
  console.log(`${list.length} article(s) dans l'inventaire eBay\n`);

  for (const it of list) {
    const qty = it.availability?.shipToLocationAvailability?.quantity;
    console.log(`SKU ${it.sku} | ${it.product?.title} | quantité : ${qty}`);

    const offers = await axios.get(`${API}/sell/inventory/v1/offer`, {
      headers,
      params: { sku: it.sku, marketplace_id: 'EBAY_US' },
    });
    for (const o of offers.data.offers || []) {
      console.log(
        `   offre ${o.offerId} | statut : ${o.status} | annonce : ${o.listing?.listingId || '—'} | prix : ${o.pricingSummary?.price?.value} $`
      );
    }
  }
} catch (err) {
  console.log('❌ Status:', err.response?.status);
  console.log('❌ Data:', JSON.stringify(err.response?.data, null, 2));
  console.log('❌ Message:', err.message);
}