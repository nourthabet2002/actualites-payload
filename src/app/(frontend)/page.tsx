import { redirect } from 'next/navigation'

// Le site n'a qu'une rubrique : l'accueil y mène directement.
export default function PageAccueil() {
  redirect('/actualites')
}
