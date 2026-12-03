import dotenv from 'dotenv';
import axios from 'axios';
dotenv.config();

const categoryId = process.argv[2] || process.env.EBAY_CATEGORY_ID || '9355';

const basic = Buffer.from(
  `${process.env.EBAY_APP_ID}:${process.env.EBAY_CERT_ID}`
).toString('base64');

try {
  const tokenRes = await axios.post(
    'https://api.sandbox.ebay.com/identity/v1/oauth2/token',
    new URLSearchParams({
      grant_type: 'client_credentials',
      scope: 'https://api.ebay.com/oauth/api_scope',
    }).toString(),
    {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Authorization: `Basic ${basic}`,
      },
    }
  );

  const res = await axios.get(
    'https://api.sandbox.ebay.com/commerce/taxonomy/v1/category_tree/0/get_item_aspects_for_category',
    {
      params: { category_id: categoryId },
      headers: { Authorization: `Bearer ${tokenRes.data.access_token}` },
    }
  );

  const aspects = res.data.aspects || [];
  const required = aspects.filter((a) => a.aspectConstraint?.aspectRequired);

  console.log(`Catégorie ${categoryId} : ${aspects.length} caractéristiques, ${required.length} obligatoires\n`);
  required.forEach((a) => {
    const mode = a.aspectConstraint.aspectMode; // FREE_TEXT ou SELECTION_ONLY
    const values = (a.aspectValues || []).slice(0, 8).map((v) => v.localizedValue);
    console.log(`- ${a.localizedAspectName}  [${mode}]`);
    if (values.length) console.log(`    exemples : ${values.join(', ')}`);
  });
} catch (err) {
  console.log('❌ Status:', err.response?.status);
  console.log('❌ Data:', JSON.stringify(err.response?.data, null, 2));
  console.log('❌ Message:', err.message);
}