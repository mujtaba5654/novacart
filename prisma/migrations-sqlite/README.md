# Archived SQLite migrations

These are the original SQLite migrations from features 001 and 002. They are kept for history only.
Since ADR-005 the project uses PostgreSQL, and `prisma/migrations/` starts from a PostgreSQL baseline
(`20261221000000_postgres_baseline`) that creates the same schema. Prisma does not read this folder.
