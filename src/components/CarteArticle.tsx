import Image from 'next/image'
import Link from 'next/link'

import { formaterDate, lien, textes, type Langue } from '@/lib/langue'
import type { Article } from '@/payload-types'

export function CarteArticle({ article, langue }: { article: Article; langue: Langue }) {
  // Une relation contient la fiche liée, ou seulement son id si elle n'a pas été chargée.
  const image = typeof article.image === 'object' ? article.image : null
  // La copie réduite n'existe pas si l'image d'origine est trop petite.
  const adresseImage = image?.sizes?.carte?.url ?? image?.url

  return (
    <li className="carte">
      <div className="carte-image">
        {image && adresseImage && (
          <Image src={adresseImage} alt={image.alt} fill sizes="(max-width: 640px) 100vw, 360px" />
        )}
      </div>
      <div className="carte-texte">
        <p className="infos">
          <span>{textes[langue].categories[article.categorie]}</span>
          {article.datePublication && (
            <time dateTime={article.datePublication}>
              {formaterDate(article.datePublication, langue)}
            </time>
          )}
        </p>
        <h2>
          <Link href={lien(`/actualites/${article.slug}`, langue)}>{article.titre}</Link>
        </h2>
        <p>{article.resume}</p>
      </div>
    </li>
  )
}
