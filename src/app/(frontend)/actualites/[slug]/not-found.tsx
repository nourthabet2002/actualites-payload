import Link from 'next/link'

import { Cadre } from '@/components/Cadre'

export default function ArticleIntrouvable() {
  return (
    <Cadre langue="fr" chemin="/actualites">
      <h1>Article introuvable</h1>
      <p>Cet article n’existe pas ou n’est plus en ligne.</p>
      <p lang="en">This article does not exist or is no longer online.</p>
      <p>
        <Link href="/actualites">Toutes les actualités</Link>
      </p>
    </Cadre>
  )
}
