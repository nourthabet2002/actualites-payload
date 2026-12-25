import type { Access, FieldAccess, PayloadRequest } from 'payload'

// Les règles d'accès sont exécutées par le serveur à chaque demande,
// qu'elle vienne du back office ou d'un appel direct à l'API.

export const estAdmin = (req: PayloadRequest): boolean => req.user?.role === 'admin'

/** Ouvert à tous, même sans connexion. */
export const toutLeMonde: Access = () => true

/** Toute personne connectée, admin ou éditeur. */
export const connecte: Access = ({ req }) => Boolean(req.user)

/** Sans connexion, seuls les articles publiés sont visibles. */
export const publieOuConnecte: Access = ({ req }) => {
  if (req.user) return true
  return { _status: { equals: 'published' } }
}

/**
 * Un admin peut tout enregistrer, un éditeur seulement des brouillons.
 * Payload s'en sert aussi pour cacher le bouton « Publier ».
 */
export const adminOuBrouillon: Access = ({ data, req }) => {
  if (estAdmin(req)) return true
  return Boolean(req.user) && data?._status !== 'published'
}

/** Collection : réservé aux admins. */
export const adminSeulement: Access = ({ req }) => estAdmin(req)

/** Champ : réservé aux admins. */
export const champAdminSeulement: FieldAccess = ({ req }) => estAdmin(req)

/** Un admin accède à tous les comptes, les autres uniquement au leur. */
export const adminOuSoiMeme: Access = ({ req }) => {
  if (estAdmin(req)) return true
  if (!req.user) return false
  // Une règle peut aussi renvoyer un filtre : « seulement les lignes où id = le mien ».
  return { id: { equals: req.user.id } }
}
