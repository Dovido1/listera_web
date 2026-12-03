import express from 'express';
import axios from 'axios';
import dotenv from 'dotenv';
import crypto from 'crypto';

dotenv.config();

const app = express();
const CLIENT_ID = process.env.ETSY_API_KEY;
const REDIRECT_URI = 'http://localhost:3003/callback';

const codeVerifier = crypto.randomBytes(32).toString('base64url');
const codeChallenge = crypto
  .createHash('sha256')
  .update(codeVerifier)
  .digest('base64url');
const scopes = 'listings_r listings_w listings_d shops_r shops_w transactions_r profile_r';
const scopeEncoded = encodeURIComponent(scopes);

app.get('/', (req, res) => {
  const authUrl = 'https://www.etsy.com/oauth/connect?' +
    'response_type=code' +
    '&redirect_uri=' + encodeURIComponent(REDIRECT_URI) +
    '&scope=' + scopeEncoded +
    '&client_id=' + CLIENT_ID +
    '&state=random_state' +
    '&code_challenge=' + codeChallenge +
    '&code_challenge_method=S256';

  res.redirect(authUrl);
});

app.get('/callback', async (req, res) => {
  const { code } = req.query;

  try {
    const response = await axios.post(
      'https://api.etsy.com/v3/public/oauth/token',
      {
        grant_type: 'authorization_code',
        client_id: CLIENT_ID,
        redirect_uri: REDIRECT_URI,
        code,
        code_verifier: codeVerifier,
      },
      { headers: { 'Content-Type': 'application/json' } }
    );

    const { access_token, refresh_token } = response.data;

    console.log('\n✅ ACCESS TOKEN OBTENU !');
    console.log('Access Token:', access_token);
    console.log('Refresh Token:', refresh_token);

    res.send(
      '<h1>Token obtenu !</h1>' +
      '<p><b>Access Token:</b> ' + access_token + '</p>' +
      '<p><b>Refresh Token:</b> ' + refresh_token + '</p>' +
      '<p>Copie ces valeurs dans ton fichier .env</p>'
    );

  } catch (err) {
    console.error('Erreur:', err.response?.data || err.message);
    res.send('Erreur: ' + JSON.stringify(err.response?.data));
  }
});

app.listen(3003, () => {
  console.log('Ouvre http://localhost:3003 dans ton navigateur');
});