const mongoose = require('mongoose');

function normalizeMongoUri(uri) {
  // MongoDB drivers reject duplicate write-concern (w) options.
  // If the configured URI contains more than one, keep one canonical majority value.
  const queryIndex = uri.indexOf('?');
  if (queryIndex === -1) return uri;

  const base = uri.slice(0, queryIndex);
  const query = uri.slice(queryIndex + 1);
  const params = new URLSearchParams(query);
  const writeConcerns = params.getAll('w');

  if (writeConcerns.length > 1) {
    params.delete('w');
    params.set('w', 'majority');
    console.warn('[db] Duplicate MongoDB "w" options detected; normalized to w=majority.');
    return `${base}?${params.toString()}`;
  }

  return uri;
}

async function connectDB() {
  const configuredUri = process.env.MONGODB_URI;
  if (!configuredUri) {
    throw new Error('MONGODB_URI is missing. Configure it in the hosting environment.');
  }

  const uri = normalizeMongoUri(configuredUri);
  mongoose.set('strictQuery', true);

  const conn = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
  });

  console.log(`[db] Connected to MongoDB: ${conn.connection.host}/${conn.connection.name}`);

  mongoose.connection.on('error', (err) => {
    console.error('[db] MongoDB connection error:', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[db] MongoDB disconnected. Mongoose will attempt to reconnect.');
  });

  return conn;
}

module.exports = connectDB;
