import path from 'path'
import { fileURLToPath } from 'url'

import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { en } from '@payloadcms/translations/languages/en'
import { fr } from '@payloadcms/translations/languages/fr'
import { buildConfig } from 'payload'
import sharp from 'sharp'

import { Articles } from './collections/Articles'
import { Media } from './collections/Media'
import { Users } from './collections/Users'
import { database } from './database'

const dirname = path.dirname(fileURLToPath(import.meta.url))

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: { baseDir: dirname },
  },
  collections: [Articles, Media, Users],
  db: database,
  editor: lexicalEditor(),
  // Langue de l'interface du back office (pas celle des articles).
  i18n: {
    fallbackLanguage: 'fr',
    supportedLanguages: { fr, en },
  },
  // Langues du contenu : un champ « localized » garde un texte par langue.
  localization: {
    locales: [
      { code: 'fr', label: 'Français' },
      { code: 'en', label: 'English' },
    ],
    defaultLocale: 'fr',
    // Si la traduction manque, le texte français est utilisé.
    fallback: true,
  },
  secret: process.env.PAYLOAD_SECRET || '',
  sharp,
  // Images : 5 Mo maximum.
  upload: {
    limits: { fileSize: 5_000_000 },
    abortOnLimit: true,
  },
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
})
