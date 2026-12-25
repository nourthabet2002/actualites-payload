import type { Article } from '@/payload-types'

export type Langue = 'fr' | 'en'
export type ParametresUrl = Promise<Record<string, string | string[] | undefined>>

/** « ?lang=en » donne l'anglais, tout le reste donne le français. */
export const lireLangue = (valeur: string | string[] | undefined): Langue =>
  valeur === 'en' ? 'en' : 'fr'

/** Garde la langue choisie d'une page à l'autre. */
export const lien = (chemin: string, langue: Langue, page = 1): string => {
  const parametres = new URLSearchParams()
  if (langue === 'en') parametres.set('lang', 'en')
  if (page > 1) parametres.set('page', String(page))
  const suite = parametres.toString()
  return suite ? `${chemin}?${suite}` : chemin
}

export const formaterDate = (date: string, langue: Langue): string =>
  new Intl.DateTimeFormat(langue === 'fr' ? 'fr-FR' : 'en-GB', {
    dateStyle: 'long',
    timeZone: 'Europe/Paris',
  }).format(new Date(date))

type Textes = {
  actualites: string
  introduction: string
  aucunArticle: string
  retour: string
  pagination: string
  precedent: string
  suivant: string
  choixLangue: string
  mentionFictive: string
  categories: Record<Article['categorie'], string>
}

// Textes fixes du site. Ceux des articles viennent de Payload.
export const textes: Record<Langue, Textes> = {
  fr: {
    actualites: 'Actualités',
    introduction: 'Salons, certifications et vie de l’entreprise.',
    aucunArticle: 'Aucun article publié pour le moment.',
    retour: 'Toutes les actualités',
    pagination: 'Pages',
    precedent: 'Articles plus récents',
    suivant: 'Articles plus anciens',
    choixLangue: 'Langue',
    mentionFictive: 'Entreprise, produits et actualités fictifs. Projet d’apprentissage.',
    categories: { salons: 'Salons', certifications: 'Certifications', entreprise: 'Entreprise' },
  },
  en: {
    actualites: 'News',
    introduction: 'Trade shows, certifications and company life.',
    aucunArticle: 'No articles published yet.',
    retour: 'All news',
    pagination: 'Pages',
    precedent: 'Newer articles',
    suivant: 'Older articles',
    choixLangue: 'Language',
    mentionFictive: 'Fictional company, products and news. Learning project.',
    categories: { salons: 'Trade shows', certifications: 'Certifications', entreprise: 'Company' },
  },
}
