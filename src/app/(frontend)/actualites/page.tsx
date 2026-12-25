import type { Metadata } from 'next'
import Link from 'next/link'

import { Cadre } from '@/components/Cadre'
import { CarteArticle } from '@/components/CarteArticle'
import { listerArticles } from '@/lib/articles'
import { lien, lireLangue, textes, type ParametresUrl } from '@/lib/langue'

type Props = { searchParams: ParametresUrl }

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const t = textes[lireLangue((await searchParams).lang)]
  return { title: `${t.actualites} | Exemple Médical (fictif)`, description: t.introduction }
}

export default async function PageActualites({ searchParams }: Props) {
  const parametres = await searchParams
  const langue = lireLangue(parametres.lang)
  const numero = Number(parametres.page)
  const page = Number.isSafeInteger(numero) && numero > 0 ? numero : 1

  const { docs, hasPrevPage, hasNextPage } = await listerArticles(langue, page)
  const t = textes[langue]

  return (
    <Cadre langue={langue} chemin="/actualites" page={page}>
      <h1>{t.actualites}</h1>
      <p className="introduction">{t.introduction}</p>

      {docs.length === 0 ? (
        <p>{t.aucunArticle}</p>
      ) : (
        <ul className="cartes">
          {docs.map((article) => (
            <CarteArticle key={article.id} article={article} langue={langue} />
          ))}
        </ul>
      )}

      {(hasPrevPage || hasNextPage) && (
        <nav className="pagination" aria-label={t.pagination}>
          {hasPrevPage && <Link href={lien('/actualites', langue, page - 1)}>{t.precedent}</Link>}
          {hasNextPage && <Link href={lien('/actualites', langue, page + 1)}>{t.suivant}</Link>}
        </nav>
      )}
    </Cadre>
  )
}
