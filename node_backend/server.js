require('dotenv').config();
const express = require('express');
const axios = require('axios');
const querystring = require('querystring');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const userRoles = {}; // key: user_id (sub), value: role

const {
  KEYCLOAK_BASE_URL,
  KEYCLOAK_REALM,
  KEYCLOAK_CLIENT_ID,
  KEYCLOAK_CLIENT_SECRET,
  REDIRECT_URI,
  FRONTEND_REDIRECT_URI,
} = process.env;

// [1] Redirect to Keycloak Login
app.get('/login', (req, res) => {
  const authUrl = `${KEYCLOAK_BASE_URL}/realms/${KEYCLOAK_REALM}/protocol/openid-connect/auth?` +
    querystring.stringify({
      client_id: KEYCLOAK_CLIENT_ID,
      response_type: 'code',
      redirect_uri: REDIRECT_URI,
      scope: 'openid profile email',
    });

  res.redirect(authUrl);
});

// [2] Handle OAuth2 Callback
app.get('/callback', async (req, res) => {
  const { code } = req.query;

  if (!code) return res.status(400).send('No code provided');

  try {
    // Exchange code for token
    const tokenResponse = await axios.post(
      `${KEYCLOAK_BASE_URL}/realms/${KEYCLOAK_REALM}/protocol/openid-connect/token`,
      querystring.stringify({
        grant_type: 'authorization_code',
        code,
        redirect_uri: REDIRECT_URI,
        client_id: KEYCLOAK_CLIENT_ID,
        client_secret: KEYCLOAK_CLIENT_SECRET,
      }),
      { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
    );

    const { access_token, id_token } = tokenResponse.data;

    // Decode token (optional) or fetch user info
    const userInfo = await axios.get(
      `${KEYCLOAK_BASE_URL}/realms/${KEYCLOAK_REALM}/protocol/openid-connect/userinfo`,
      {
        headers: {
          Authorization: `Bearer ${access_token}`,
        },
      }
    );

    // Send to Flutter app (redirect with token as param)
    const redirectUri = `${FRONTEND_REDIRECT_URI}?access_token=${access_token}`;
    res.redirect(redirectUri);
  } catch (err) {
    console.error('Callback error:', err.response?.data || err.message);
    res.status(500).send('Login failed');
  }
});

// [3] (Opsional) Terima Role dari Flutter
app.post('/select-role', async (req, res) => {
  const { access_token, selected_role } = req.body;

  if (!access_token || !selected_role) {
    return res.status(400).json({ message: 'Missing token or role' });
  }

  try {
    // Verifikasi token dengan ambil user info
    const userInfoRes = await axios.get(
      `${KEYCLOAK_BASE_URL}/realms/${KEYCLOAK_REALM}/protocol/openid-connect/userinfo`,
      {
        headers: {
          Authorization: `Bearer ${access_token}`,
        },
      }
    );

    const user = userInfoRes.data;
    const userId = user.sub;

    // Simpan role untuk user
    userRoles[userId] = selected_role;

    res.json({
      message: `Role '${selected_role}' saved for user '${user.preferred_username}'`,
      user,
      selected_role,
    });

  } catch (error) {
    console.error('Error verifying token or saving role:', error.response?.data || error.message);
    res.status(401).json({ message: 'Invalid access token' });
  }
});

// Start Server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`BFF server running at http://localhost:${PORT}`);
});
