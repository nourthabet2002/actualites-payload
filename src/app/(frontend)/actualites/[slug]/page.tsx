import {
  LinkJSXConverter,
  RichText,
  type JSXConvertersFunction,
} from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Cadre } from '@/components/Cadre'
import { lireArticle } from '@/lib/articles'
import {
  formaterDate,
  lien,
  lireLangue,
  textes,
  type Langue,
  type ParametresUrl,
} from '@/lib/langue'

type Props = { params: Promise<{ slug: string }>; searchParams: ParametresUrl }

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const article = await lireArticle((await params).slug, lireLangue((await searchParams).lang))
  if (!article) return { title: 'Article introuvable' }
  return { title: `${article.titre} | Exemple Médical (fictif)`, description: article.resume }
}

// Le contenu est enregistré en JSON : RichText le transforme en HTML.
// On lui indique seulement où mènent les liens vers d'autres articles.
const convertisseurs =
  (langue: Langue): JSXConvertersFunction =>
  ({ defaultConverters }) => ({
    ...defaultConverters,
    ...LinkJSXConverter({
      internalDocToHref: ({ linkNode }) => {
        const doc = linkNode.fields.doc
        const cible = doc?.relationTo === 'articles' && typeof doc.value === 'object' ? doc.value : null
        return lien(cible?.slug ? `/actualites/${cible.slug}` : '/actualites', langue)
      },
    }),
  })

export default async function PageArticle({ params, searchParams }: Props) {
  const { slug } = await params
  const langue = lireLangue((await searchParams).lang)
  const article = await lireArticle(slug, langue)

  // Article inexistant ou brouillon : même réponse, pour ne pas révéler qu'un brouillon existe.
  if (!article) notFound()

  const t = textes[langue]
  const image = typeof article.image === 'object' ? article.image : null

  return (
    <Cadre langue={langue} chemin={`/actualites/${slug}`}>
      <article className="article">
        <Link href={lien('/actualites', langue)}>{t.retour}</Link>
        <p className="infos">
          <span>{t.categories[article.categorie]}</span>
          {article.datePublication && (
            <time dateTime={article.datePublication}>
              {formaterDate(article.datePublication, langue)}
            </time>
          )}
        </p>
        <h1>{article.titre}</h1>
        <p className="introduction">{article.resume}</p>
        {image?.url && image.width && image.height && (
          <Image
            className="article-image"
            src={image.url}
            alt={image.alt}
            width={image.width}
            height={image.height}
            sizes="(max-width: 760px) 100vw, 720px"
            loading="eager"
          />
        )}
        <RichText
          className="contenu"
          data={article.contenu}
          converters={convertisseurs(langue)}
        />
      </article>
    </Cadre>
  )
}
