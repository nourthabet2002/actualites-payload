import Link from 'next/link'
import type { ReactNode } from 'react'

import { lien, textes, type Langue } from '@/lib/langue'

type Props = {
  children: ReactNode
  langue: Langue
  /** Adresse de la page affichée, pour changer de langue sans la quitter. */
  chemin: string
  page?: number
}

/** En-tête et pied de page communs. */
export function Cadre({ children, langue, chemin, page }: Props) {
  const t = textes[langue]

  return (
    <div className="cadre" lang={langue}>
      <header className="entete">
        <Link className="marque" href={lien('/actualites', langue)}>
          Exemple Médical
        </Link>
        <nav className="langues" aria-label={t.choixLangue}>
          {(['fr', 'en'] as const).map((code) => (
            <Link
              key={code}
              href={lien(chemin, code, page)}
              hrefLang={code}
              lang={code}
              aria-current={code === langue ? 'true' : undefined}
            >
              {code === 'fr' ? 'Français' : 'English'}
            </Link>
          ))}
        </nav>
      </header>
      <main>{children}</main>
      <footer className="pied">{t.mentionFictive}</footer>
    </div>
  )
}
