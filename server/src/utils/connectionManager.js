import mongoose from "mongoose";

// simple cache of connections keyed by tenantId
const connections = {}; // { tenantId: mongoose.Connection }

export function getTenantConnection(tenantId) {
  if (!tenantId) {
    // fall back to primary default connection
    return mongoose.connection;
  }

  if (connections[tenantId]) {
    return connections[tenantId];
  }

  // derive a URI / db name from environment var template
  const baseUri = process.env.MONGO_URI_TEMPLATE; // e.g. 'mongodb://localhost:27017/cms_{tenant}'
  if (!baseUri) {
    throw new Error("MONGO_URI_TEMPLATE not configured for tenant databases");
  }

  const uri = baseUri.replace("{tenant}", tenantId.toString());
  const conn = mongoose.createConnection(uri, {
    useNewUrlParser: true,
    useUnifiedTopology: true
  });

  // optionally register models on this connection here if using connection-specific models
  // e.g. conn.model('Post', postSchema);

  connections[tenantId] = conn;
  return conn;
}
