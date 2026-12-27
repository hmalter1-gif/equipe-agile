export type AgentEnCours = {
  id: string
  type: string
  description: string
  us: string | null
  debut: number
  fin: number | null
  statut: 'en cours' | 'terminé' | 'échoué' | 'arrêté'
}

export type UsResume = {
  id: string
  titre: string
  statut: string
  priorite: string
  epic: string
  modifie: number
}

export type EpicResume = {
  id: string
  titre: string
  increment: string
  statut: string
  us: string[]
}

export type Version = {
  nom: string
  ligne: string
  statut: string
}


export type Tache = { titre: string; pour: string; etat: string; comment?: string }

export type Tableau = {
  maj?: string
  version_en_cours?: string
  versions?: { nom: string; titre?: string; statut?: string; objectif?: string; signe?: string; envois?: { paquet?: string; date?: string; contenu?: string }[]; fonctionnalites?: { titre: string; etat?: string; us?: string[] }[]; taches?: Tache[] }[]
  questions?: { num?: number | string; texte: string; defaut?: string }[]
  tests?: { titre: string; comment?: string; quand?: string }[]
  feedback?: { texte: string; devenu?: string }[]
  message_testeurs?: { version?: string; texte: string; envoye?: boolean } | null
}

export type Snapshot = {
  projet: string
  lu: number
  incrementEnCours: string
  us: UsResume[]
  epics: EpicResume[]
  questions: string[]
  checklist: string[]
  journal: string[]
  abouti: string
  versions: Version[]
  tags: string[]
  usParVersion: Record<string, string[]>
  usTableauParVersion?: Record<string, string[]>
  tableau: Tableau | null
  feedbackChemin: string
  feedbackEnAttente: string[]
  erreur: string | null
}

declare module 'claude-code' {
  interface PluginState {
    'equipe-tableau': {
      projet: string | null
      agents: AgentEnCours[]
      vue: 'encours' | 'roadmap'
      snapshot: Snapshot | null
      candidats: string[]
      deplie: string | null
      deplieF: string | null
      saisieFb: number
    }
  }
}
