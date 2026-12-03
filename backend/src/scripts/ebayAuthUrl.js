import dotenv from 'dotenv';
dotenv.config();

const scopes = [
  'https://api.ebay.com/oauth/api_scope/sell.inventory',
  'https://api.ebay.com/oauth/api_scope/sell.account',
].join(' ');

const url =
  'https://auth.sandbox.ebay.com/oauth2/authorize' +
  '?client_id=' + encodeURIComponent(process.env.EBAY_APP_ID) +
  '&redirect_uri=' + encodeURIComponent(process.env.EBAY_RUNAME) +
  '&response_type=code' +
  '&scope=' + encodeURIComponent(scopes);

console.log('\nOuvre ce lien dans ton navigateur :\n');
console.log(url + '\n');