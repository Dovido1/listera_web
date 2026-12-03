import dotenv from 'dotenv';
import axios from 'axios';
dotenv.config();

const search = (process.argv[2] || '').toLowerCase();

try {
  const response = await axios.get(
    'https://openapi.etsy.com/v3/application/seller-taxonomy/nodes',
    {
      headers: {
        'x-api-key': `${process.env.ETSY_API_KEY}:${process.env.ETSY_SHARED_SECRET}`,
      },
    }
  );

  // L'arbre des catégories est imbriqué : on l'aplatit avec le chemin complet
  const flat = [];
  const walk = (nodes, parents = []) => {
    for (const n of nodes) {
      const pathNames = [...parents, n.name];
      flat.push({ id: n.id, path: pathNames.join(' > '), leaf: !n.children?.length });
      if (n.children?.length) walk(n.children, pathNames);
    }
  };
  walk(response.data.results);

  const matches = search
    ? flat.filter((n) => n.path.toLowerCase().includes(search))
    : flat.filter((n) => !n.path.includes(' > '));

  console.log(`✅ ${matches.length} catégorie(s) trouvée(s)\n`);
  matches.slice(0, 40).forEach((n) =>
    console.log(`${n.id}  ${n.leaf ? '[précise]' : '[générale]'}  ${n.path}`)
  );
} catch (err) {
  console.log('❌ Status:', err.response?.status);
  console.log('❌ Data:', err.response?.data);
  console.log('❌ Message:', err.message);
}