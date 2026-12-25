import type { CollectionBeforeValidateHook, CollectionConfig } from 'payload'

import { adminOuSoiMeme, adminSeulement, champAdminSeulement } from '../access/roles'

// Le tout premier compte devient admin : sinon, personne ne pourrait gérer les autres.
const premierCompteAdmin: CollectionBeforeValidateHook = async ({ data, operation, req }) => {
  if (operation !== 'create') return data

  const { totalDocs } = await req.payload.count({ collection: 'users', req })
  return totalDocs === 0 ? { ...data, role: 'admin' } : data
}

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Utilisateur', plural: 'Utilisateurs' },
  // « auth » ajoute l'e-mail, le mot de passe et la connexion.
  auth: true,
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'role'],
  },
  access: {
    create: adminSeulement,
    read: adminOuSoiMeme,
    update: adminOuSoiMeme,
    delete: adminSeulement,
    unlock: adminSeulement,
  },
  hooks: {
    beforeValidate: [premierCompteAdmin],
  },
  fields: [
    {
      name: 'role',
      label: 'Rôle',
      type: 'select',
      required: true,
      defaultValue: 'editeur',
      options: [
        { label: 'Administrateur', value: 'admin' },
        { label: 'Éditeur', value: 'editeur' },
      ],
      // Un éditeur peut modifier son compte, mais pas son propre rôle.
      access: {
        create: champAdminSeulement,
        update: champAdminSeulement,
      },
      admin: {
        description: 'Un éditeur rédige des articles. Un administrateur peut aussi publier et gérer les comptes.',
      },
    },
  ],
}
