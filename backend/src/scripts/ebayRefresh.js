import dotenv from 'dotenv';
import axios from 'axios';
import fs from 'fs';
dotenv.config();

const scopes = [
  'https://api.ebay.com/oauth/api_scope/sell.inventory',
  'https://api.ebay.com/oauth/api_scope/sell.account',
].join(' ');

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

console.log('Longueur du refresh token lu :', process.env.EBAY_REFRESH_TOKEN?.length);

try {
  const response = await axios.post(
    'https://api.sandbox.ebay.com/identity/v1/oauth2/token',
    new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: process.env.EBAY_REFRESH_TOKEN,
      scope: scopes,
    }).toString(),
    {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Authorization: `Basic ${basic}`,
      },
    }
  );

  setEnv('EBAY_ACCESS_TOKEN', response.data.access_token);
  console.log('✅ Nouvel access token enregistré dans le .env');
  console.log('Durée (secondes) :', response.data.expires_in);
} catch (err) {
  console.log('❌ Status:', err.response?.status);
  console.log('❌ Data:', err.response?.data);
  console.log('❌ Message:', err.message);
}