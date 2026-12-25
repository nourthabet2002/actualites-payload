import { sqliteAdapter } from '@payloadcms/db-sqlite'

// Seul fichier du code qui sait quelle base de données est utilisée.
//
// Pour passer à PostgreSQL plus tard :
//   1. installer @payloadcms/db-postgres (même version que payload) ;
//   2. remplacer l'adaptateur ci-dessous par :
//        postgresAdapter({ pool: { connectionString: process.env.DATABASE_URL } })
//   3. mettre l'adresse PostgreSQL dans DATABASE_URL (fichier .env).
export const database = sqliteAdapter({
  client: {
    url: process.env.DATABASE_URL || '',
  },
})
