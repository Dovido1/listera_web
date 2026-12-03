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

const step = async (name, fn) => {
  try {
    const res = await fn();
    console.log(`✅ ${name}`, res?.data ? JSON.stringify(res.data) : '');
    return res;
  } catch (err) {
    console.log(`❌ ${name} — status ${err.response?.status}`);
    console.log(JSON.stringify(err.response?.data, null, 2) || err.message);
    return null;
  }
};

// 1. Inscription aux business policies
await step('Inscription business policies', () =>
  axios.post(
    `${API}/sell/account/v1/program/opt_in`,
    { programType: 'SELLING_POLICY_MANAGEMENT' },
    { headers }
  )
);

// 2. Lieu d'inventaire
await step("Lieu d'inventaire", () =>
  axios.post(
    `${API}/sell/inventory/v1/location/listera-main`,
    {
      location: {
        address: {
          addressLine1: '2300 Victory Ave',
          city: 'Dallas',
          stateOrProvince: 'TX',
          postalCode: '75219',
          country: 'US',
        },
      },
      locationTypes: ['WAREHOUSE'],
      name: 'Listera Main',
      merchantLocationStatus: 'ENABLED',
    },
    { headers }
  )
);

// 3. Règle de livraison
const ful = await step('Règle de livraison', () =>
  axios.post(
    `${API}/sell/account/v1/fulfillment_policy`,
    {
      name: 'Listera livraison',
      marketplaceId: 'EBAY_US',
      categoryTypes: [{ name: 'ALL_EXCLUDING_MOTORS_VEHICLES' }],
      handlingTime: { value: 2, unit: 'DAY' },
      shippingOptions: [
        {
          optionType: 'DOMESTIC',
          costType: 'FLAT_RATE',
          shippingServices: [
            {
              sortOrder: 1,
              shippingCarrierCode: 'USPS',
              shippingServiceCode: 'USPSPriority',
              shippingCost: { value: '5.00', currency: 'USD' },
              freeShipping: false,
            },
          ],
        },
      ],
    },
    { headers }
  )
);

// 4. Règle de retours
const ret = await step('Règle de retours', () =>
  axios.post(
    `${API}/sell/account/v1/return_policy`,
    {
      name: 'Listera retours',
      marketplaceId: 'EBAY_US',
      categoryTypes: [{ name: 'ALL_EXCLUDING_MOTORS_VEHICLES' }],
      returnsAccepted: true,
      returnPeriod: { value: 30, unit: 'DAY' },
      refundMethod: 'MONEY_BACK',
      returnShippingCostPayer: 'BUYER',
    },
    { headers }
  )
);

// 5. Règle de paiement
const pay = await step('Règle de paiement', () =>
  axios.post(
    `${API}/sell/account/v1/payment_policy`,
    {
      name: 'Listera paiement',
      marketplaceId: 'EBAY_US',
      categoryTypes: [{ name: 'ALL_EXCLUDING_MOTORS_VEHICLES' }],
      immediatePay: false,
    },
    { headers }
  )
);

console.log('\n--- À mettre dans backend/.env ---');
console.log('EBAY_MERCHANT_LOCATION_KEY=listera-main');
console.log('EBAY_FULFILLMENT_POLICY_ID=' + (ful?.data?.fulfillmentPolicyId || '???'));
console.log('EBAY_RETURN_POLICY_ID=' + (ret?.data?.returnPolicyId || '???'));
console.log('EBAY_PAYMENT_POLICY_ID=' + (pay?.data?.paymentPolicyId || '???'));