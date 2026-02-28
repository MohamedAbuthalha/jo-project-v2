/**
 * Utility functions for adding tenant filtering to mongoose queries.
 */

export const scopeQuery = (query, tenant) => {
  if (tenant && tenant._id) {
    return query.where({ tenantId: tenant._id });
  }
  return query;
};