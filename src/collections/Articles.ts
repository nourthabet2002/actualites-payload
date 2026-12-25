import type { CollectionConfig } from 'payload'

import { adminOuBrouillon, adminSeulement, connecte, publieOuConnecte } from '../access/roles'
import { editeurBrouillonSeulement } from '../hooks/editeurBrouillonSeulement'
import { preparerArticle } from '../hooks/preparerArticle'

export const Articles: CollectionConfig = {
  slug: 'articles',
  labels: { singular: 'Article', plural: 'Articles' },
  admin: {
    useAsTitle: 'titre',
    defaultColumns: ['titre', 'categorie', 'datePublication', '_status'],
  },
  defaultSort: '-datePublication',
  // Ajoute l'état « brouillon » ou « publié » (champ _status) et l'historique des versions.
  versions: { drafts: true },
  access: {
    read: publieOuConnecte,
    readVersions: connecte,
    create: adminOuBrouillon,
    update: adminOuBrouillon,
    delete: adminSeulement,
  },
  hooks: {
    beforeOperation: [editeurBrouillonSeulement],
    beforeValidate: [preparerArticle],
  },
  // « required » n'est exigé qu'à la publication : un brouillon peut être incomplet.
  fields: [
    {
      name: 'titre',
      label: 'Titre',
      type: 'text',
      required: true,
      localized: true,
      maxLength: 150,
    },
    {
      name: 'resume',
      label: 'Résumé',
      type: 'textarea',
      required: true,
      localized: true,
      maxLength: 300,
      admin: { description: 'Affiché sur la carte de l’article. 300 caractères maximum.' },
    },
    {
      name: 'image',
      label: 'Image',
      type: 'upload',
      relationTo: 'media',
      required: true,
    },
    {
      name: 'contenu',
      label: 'Contenu',
      type: 'richText',
      required: true,
      localized: true,
    },
    {
      name: 'categorie',
      label: 'Catégorie',
      type: 'select',
      required: true,
      options: [
        { label: 'Salons', value: 'salons' },
        { label: 'Certifications', value: 'certifications' },
        { label: 'Entreprise', value: 'entreprise' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'datePublication',
      label: 'Date de publication',
      type: 'date',
      index: true,
      admin: {
        position: 'sidebar',
        date: { displayFormat: 'dd/MM/yyyy' },
        description: 'Si elle est vide, la date du jour est mise à la publication.',
      },
    },
    {
      name: 'slug',
      label: 'Adresse (slug)',
      type: 'text',
      unique: true,
      index: true,
      admin: {
        position: 'sidebar',
        description: 'Fin de l’adresse de la page. Si elle est vide, elle est créée depuis le titre français.',
      },
    },
  ],
}
