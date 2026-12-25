import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

import type { Langue } from './langue'

// Les pages tournent sur le serveur : elles interrogent Payload directement,
// sans passer par l'adresse /api.
//
// Attention : dans ce cas, Payload ignore les règles d'accès par défaut.
// « overrideAccess: false » les réactive. Comme aucun utilisateur n'est transmis,
// la lecture se fait comme un visiteur : articles publiés uniquement.
const commeVisiteur = { overrideAccess: false } as const

const ARTICLES_PAR_PAGE = 9

export const listerArticles = async (langue: Langue, page: number) => {
  const payload = await getPayload({ config })
  return payload.find({
    ...commeVisiteur,
    collection: 'articles',
    locale: langue,
    sort: '-datePublication',
    limit: ARTICLES_PAR_PAGE,
    page,
  })
}

// « cache » évite de lire deux fois l'article pour une même visite (titre de l'onglet et page).
export const lireArticle = cache(async (slug: string, langue: Langue) => {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    ...commeVisiteur,
    collection: 'articles',
    locale: langue,
    where: { slug: { equals: slug } },
    limit: 1,
  })
  return docs[0] ?? null
})
