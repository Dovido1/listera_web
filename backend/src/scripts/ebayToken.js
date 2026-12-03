import dotenv from 'dotenv';
import axios from 'axios';
import fs from 'fs';
dotenv.config();

const callbackUrl = process.argv[2];
if (!callbackUrl) {
  console.log('Usage : node src/scripts/ebayToken.js "ADRESSE_COMPLETE_DE_RETOUR"');
  process.exit(1);
}

// URL décode automatiquement le code reçu
const code = new URL(callbackUrl).searchParams.get('code');
if (!code) {
  console.log('❌ Aucun code trouvé dans cette adresse.');
  process.exit(1);
}

const basic = Buffer.from(
  `${process.env.EBAY_APP_ID}:${process.env.EBAY_CERT_ID}`
).toString('base64');

const setEnv = (key, value) => {
  let env = fs.readFileSync('.env', 'utf8');
  const re = new RegExp(`^${key}=.*$`, 'm');
  const line = `${key}="${value}"`;
  env = re.test(env)
    ? env.replace(re, () => line)
    : env.trimEnd() + `\n${line}\n`;
  fs.writeFileSync('.env', env);
};

try {
  const response = await axios.post(
    'https://api.sandbox.ebay.com/identity/v1/oauth2/token',
    new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: process.env.EBAY_RUNAME,
    }).toString(),
    {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Authorization: `Basic ${basic}`,
      },
    }
  );

  setEnv('EBAY_ACCESS_TOKEN', response.data.access_token);
  setEnv('EBAY_REFRESH_TOKEN', response.data.refresh_token);
  console.log('✅ Tokens eBay enregistrés dans le .env');
  console.log('Durée de l\'access token (secondes) :', response.data.expires_in);
} catch (err) {
  console.log('❌ Status:', err.response?.status);
  console.log('❌ Data:', err.response?.data);
  console.log('❌ Message:', err.message);
}