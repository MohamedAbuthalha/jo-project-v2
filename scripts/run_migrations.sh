#!/bin/bash
# call before deploying new release; requires MONGO_URI in env
node server/src/utils/migration.js
# optionally run other migration files, e.g. seed roles for new tenants
# node server/src/utils/anotherMigration.js
