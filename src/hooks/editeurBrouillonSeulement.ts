import { Forbidden } from 'payload'
import type { CollectionBeforeOperationHook } from 'payload'

import { estAdmin } from '../access/roles'

// S'exécute avant toute opération sur un article, qu'elle vienne du back office,
// de l'API REST ou de GraphQL. Pour un éditeur, tout enregistrement devient un
// brouillon : la version en ligne ne change jamais sans un admin.
export const editeurBrouillonSeulement: CollectionBeforeOperationHook = ({
  args,
  operation,
  overrideAccess,
  req,
}) => {
  // overrideAccess : code interne du serveur, qui a choisi d'ignorer les droits.
  if (overrideAccess || !req.user || estAdmin(req)) return

  // Restaurer une ancienne version sans passer par un brouillon la remettrait en ligne.
  if (operation === 'restoreVersion') {
    if (!('draft' in args) || args.draft !== true) throw new Forbidden(req.t)
    return
  }

  if ((operation === 'create' || operation === 'update') && 'data' in args) {
    const data = (args.data ?? {}) as Record<string, unknown>
    if ('_status' in data && data._status !== 'draft') throw new Forbidden(req.t)

    return {
      ...args,
      data: { ...data, _status: 'draft' },
      draft: true,
      // Options de Payload qui publient ou dépublient directement.
      publishAllLocales: undefined,
      publishSpecificLocale: undefined,
      unpublishAllLocales: undefined,
    } as unknown as typeof args
  }
}
