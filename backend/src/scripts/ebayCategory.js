import dotenv from 'dotenv';
import axios from 'axios';
dotenv.config();

const query = process.argv[2] || 'cell phone';

const basic = Buffer.from(
  `${process.env.EBAY_APP_ID}:${process.env.EBAY_CERT_ID}`
).toString('base64');

try {
  // Jeton d'application (pas besoin du compte vendeur pour lire les catégories)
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

  // L'arbre 0 correspond au site eBay États-Unis
  const res = await axios.get(
    'https://api.sandbox.ebay.com/commerce/taxonomy/v1/category_tree/0/get_category_suggestions',
    {
      params: { q: query },
      headers: { Authorization: `Bearer ${tokenRes.data.access_token}` },
    }
  );

  const suggestions = res.data.categorySuggestions || [];
  console.log(`✅ ${suggestions.length} suggestion(s) pour "${query}"\n`);
  suggestions.forEach((s) => {
    const chemin = [
      ...(s.categoryTreeNodeAncestors || []).map((a) => a.categoryName).reverse(),
      s.category.categoryName,
    ].join(' > ');
    console.log(`${s.category.categoryId}  ${chemin}`);
  });
} catch (err) {
  console.log('❌ Status:', err.response?.status);
  console.log('❌ Data:', JSON.stringify(err.response?.data, null, 2));
  console.log('❌ Message:', err.message);
}