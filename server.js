require('dotenv').config();
const app = require('./app.js');

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Auth server running at http://localhost:${PORT}`);
  if (!process.env.JWT_SECRET) {
    console.warn('⚠️  JWT_SECRET not set in .env — using an insecure dev default. Set it before deploying!');
  }
});
