import { ValidationError } from 'payload'
import type { CollectionBeforeValidateHook, PayloadRequest } from 'payload'

/** « Salon de Genève : à bientôt ! » devient « salon-de-geneve-a-bientot ». */
export const enSlug = (texte: string): string =>
  texte
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

/** Ajoute -2, -3… si un autre article utilise déjà cette adresse. */
const slugLibre = async (base: string, req: PayloadRequest): Promise<string> => {
  for (let numero = 1; ; numero++) {
    const slug = numero === 1 ? base : `${base}-${numero}`
    const { totalDocs } = await req.payload.count({
      collection: 'articles',
      where: { slug: { equals: slug } },
      req,
    })
    if (totalDocs === 0) return slug
  }
}

const champsTraduits = ['titre', 'resume', 'contenu'] as const

const champsFrancaisManquants = async (id: number | undefined, req: PayloadRequest) => {
  if (!id) return [...champsTraduits]

  // « req » n'est pas transmis : cette lecture en français changerait la langue
  // de l'enregistrement en cours.
  const francais = await req.payload.findByID({
    collection: 'articles',
    id,
    depth: 0,
    draft: true,
    fallbackLocale: false,
    locale: 'fr',
  })
  return champsTraduits.filter((champ) => !francais[champ])
}

// S'exécute avant chaque enregistrement : complète l'adresse et la date.
export const preparerArticle: CollectionBeforeValidateHook = async ({ data, originalDoc, req }) => {
  if (!data) return data

  // Un appel à l'API peut n'envoyer que quelques champs : on complète avec l'existant.
  const valeur = (champ: string) => (champ in data ? data[champ] : originalDoc?.[champ])

  if (typeof data.slug === 'string') data.slug = enSlug(data.slug)

  // L'adresse est la même dans les deux langues : elle vient du titre français.
  const titre = valeur('titre')
  if (!valeur('slug') && req.locale === 'fr' && typeof titre === 'string' && enSlug(titre)) {
    data.slug = await slugLibre(enSlug(titre), req)
  }

  if (data._status === 'published') {
    if (!valeur('datePublication')) data.datePublication = new Date().toISOString()

    if (!valeur('slug')) {
      throw new ValidationError({
        collection: 'articles',
        errors: [
          { path: 'slug', message: "Adresse manquante : enregistrez d'abord un titre en français." },
        ],
        req,
      })
    }

    // Payload vérifie seulement la langue affichée. Le français servant de secours
    // quand l'anglais manque, il doit toujours être complet.
    if (req.locale !== 'fr') {
      const manquants = await champsFrancaisManquants(originalDoc?.id, req)
      if (manquants.length > 0) {
        throw new ValidationError({
          collection: 'articles',
          errors: manquants.map((champ) => ({
            path: champ,
            message: 'À remplir en français avant de publier.',
          })),
          req,
        })
      }
    }
  }

  return data
}
