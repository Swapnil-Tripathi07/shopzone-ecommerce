require('dotenv').config();
const { initDatabase, run, seedProducts } = require('./database');

(async () => {
  try {
    await initDatabase();
    await run('DELETE FROM products');
    await seedProducts();
    console.log('Database reset and re-seeded successfully.');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
})();
