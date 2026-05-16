/**
 * Because Database is a singleton, we need to reset its private #instance
 * between tests so each suite starts with a clean slate.
 * We do this by forcing a module re-require after clearing the cache.
 */
function getFreshDatabase() {
  // Clear the singleton by removing the module from Node's cache
  const resolved = require.resolve('../../src/core/database');
  delete require.cache[resolved];
  const Database = require('../../src/core/database');
  return Database;
}

function getDbWithSchemas() {
  const Database = getFreshDatabase();
  const db = Database.getInstance();

  const registerSchemas = require('../../src/core/register-schemas');
  registerSchemas(db);

  return db;
}

module.exports = { getFreshDatabase, getDbWithSchemas };
