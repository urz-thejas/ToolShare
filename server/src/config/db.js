const mongoose = require('mongoose');

/**
 * Redacts credentials from a MongoDB URI for safe logging.
 * Replaces username:password with ***:*** in the URI.
 * Returns a string safe to print to logs.
 */
const safeUri = (uri) => {
  try {
    const u = new URL(uri);
    if (u.username) u.username = '***';
    if (u.password) u.password = '***';
    return u.toString();
  } catch {
    // If URL parsing fails, return a fully redacted placeholder
    return '[redacted URI]';
  }
};

const connectDB = async () => {
  // ── Guard: require MONGODB_URI to be explicitly set ──────────────────────
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error(
      '[MongoDB] FATAL: MONGODB_URI environment variable is not set.\n' +
      '  Add your MongoDB Atlas connection string to server/.env:\n' +
      '  MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/<dbname>?retryWrites=true&w=majority'
    );
    process.exit(1);
  }

  console.log('[MongoDB] Connecting to:', safeUri(uri));

  try {
    const conn = await mongoose.connect(uri);

    const { host, port, name } = conn.connection;
    // Log host and db name only — never the full URI, user, or password
    console.log(`[MongoDB] Connected — host: ${host}${port ? ':' + port : ''}, database: ${name}`);

    // Warn on unexpected disconnection
    mongoose.connection.on('disconnected', () => {
      console.warn('[MongoDB] Connection lost. Mongoose will attempt automatic reconnection.');
    });

    mongoose.connection.on('error', (err) => {
      console.error('[MongoDB] Connection error:', err.message);
    });

  } catch (error) {
    // Log the error type and message only — never the full URI
    console.error(
      '[MongoDB] Connection FAILED.\n' +
      '  Error:', error.message, '\n' +
      '  Verify that:\n' +
      '    1. MONGODB_URI in server/.env is correct.\n' +
      '    2. Your IP address is whitelisted in MongoDB Atlas Network Access.\n' +
      '    3. The Atlas cluster is not paused.'
    );
    process.exit(1);
  }
};

module.exports = connectDB;
