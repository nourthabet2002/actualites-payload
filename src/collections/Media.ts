import path from 'path'
import { fileURLToPath } from 'url'

import type { CollectionConfig } from 'payload'

import { adminSeulement, connecte, toutLeMonde } from '../access/roles'

const dirname = path.dirname(fileURLToPath(import.meta.url))

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Média', plural: 'Médias' },
  access: {
    // Le site public doit pouvoir afficher les images.
    read: toutLeMonde,
    create: connecte,
    // Remplacer une image changerait aussitôt les articles déjà en ligne :
    // comme la publication, c'est donc réservé aux admins.
    update: adminSeulement,
    delete: adminSeulement,
  },
  upload: {
    // Les fichiers vont dans /media, à la racine du projet. La base n'en garde que la description.
    staticDir: path.resolve(dirname, '../../media'),
    // Pas de SVG : ce format peut contenir du code.
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    // Copie réduite créée à l'envoi, pour les cartes d'articles.
    imageSizes: [{ name: 'carte', width: 800, height: 450, position: 'centre' }],
    adminThumbnail: 'carte',
  },
  fields: [
    {
      name: 'alt',
      label: 'Texte alternatif',
      type: 'text',
      required: true,
      localized: true,
      admin: {
        description: "Décrit l'image pour les personnes qui ne la voient pas (lecteur d'écran, image non chargée).",
      },
    },
  ],
}
