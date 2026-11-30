import type { Register } from 'claude-code'

import type { AgentEnCours, EpicResume, Snapshot, Tableau, UsResume, Version } from '../types'

// Panneau du mode /equipe : lit les fichiers .equipe/ du projet de ce fil.
// Aucun appel au modèle : tout est lu sur le disque ou vu passer (lancement
// et rapport des agents).

const PANE = 'equipe'
const TITRE = 'Équipe'
// Le dossier des projets : lu dans les réglages du mode équipe (~/.claude/equipe-agile/reglages.md)
let dossierProjetsCache: string | null | undefined
const dossierProjets = async ($: any): Promise<string | null> => {
  if (dossierProjetsCache !== undefined) return dossierProjetsCache
  dossierProjetsCache = null
  const maison = (await $.env.get('USERPROFILE')) ?? (await $.env.get('HOME')) ?? ''
  const config = (await $.env.get('CLAUDE_CONFIG_DIR')) ?? (maison !== '' ? joindre(maison, '.claude') : '')
  for (const base of config !== '' ? [joindre(config, 'equipe-agile', 'reglages.md')] : []) {
    try {
      const texte: string = await $.fs.read(base)
      const m = texte.match(/Dossier des projets\*{0,2}\s*:\s*`?([^`\n<]+?)`?\s*$/m)
      const val = m ? (m[1] ?? '').trim() : ''
      if (val !== '' && !val.startsWith('<')) dossierProjetsCache = val
    } catch {
      // pas de réglages : on se contente des chemins vus dans le fil
    }
  }
  return dossierProjetsCache
}

const R_PROJET = { plugin: 'equipe-tableau', key: 'projet' } as const
const R_AGENTS = { plugin: 'equipe-tableau', key: 'agents' } as const
const R_VUE = { plugin: 'equipe-tableau', key: 'vue' } as const
const R_SNAPSHOT = { plugin: 'equipe-tableau', key: 'snapshot' } as const
const R_CANDIDATS = { plugin: 'equipe-tableau', key: 'candidats' } as const
const R_DEPLIE = { plugin: 'equipe-tableau', key: 'deplie' } as const


const lireProjetCourant = async ($: any): Promise<string | null> => (await $.state.get(R_PROJET)).value ?? null
const lireAgents = async ($: any): Promise<AgentEnCours[]> => (await $.state.get(R_AGENTS)).value ?? []
const lireVue = async ($: any): Promise<'encours' | 'roadmap'> => (await $.state.get(R_VUE)).value ?? 'encours'
const lireSnapshot = async ($: any): Promise<Snapshot | null> => (await $.state.get(R_SNAPSHOT)).value ?? null

// ---------- lecture des fichiers ----------

const sep = (dossier: string) => (dossier.includes('/') && !dossier.includes('\\') ? '/' : '\\')
const joindre = (dossier: string, ...parts: string[]) => [dossier.replace(/[\\/]+$/, ''), ...parts].join(sep(dossier))

const champ = (texte: string, nom: string): string => {
  const m = texte.match(new RegExp(`^${nom}\\s*:\\s*(.+)$`, 'mi'))
  return m ? (m[1] ?? '').trim() : ''
}

const sansMarkdown = (t: string) => t.replace(/\*\*/g, '').replace(/`/g, '').trim()

const section = (texte: string, titre: RegExp): string => {
  const lignes = texte.split(/\r?\n/)
  const debut = lignes.findIndex(l => /^#{1,3} /.test(l) && titre.test(l))
  if (debut < 0) return ''
  const niveau = ((lignes[debut] ?? '').match(/^#+/) ?? ['##'])[0].length
  const fin = lignes.findIndex((l, i) => i > debut && new RegExp(`^#{1,${niveau}} `).test(l))
  return lignes.slice(debut + 1, fin < 0 ? undefined : fin).join('\n')
}

const lire = async ($: any, chemin: string): Promise<string> => {
  try {
    return await $.fs.read(chemin)
  } catch {
    return ''
  }
}

// Garde seulement ce qui a la bonne forme : un fichier mal écrit ne doit pas casser le panneau
const texteSur = (v: unknown): string | undefined => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : undefined)
const normaliserTableau = (brut: unknown): Tableau | null => {
  if (!brut || typeof brut !== 'object' || Array.isArray(brut)) return null
  const t = brut as Record<string, unknown>
  const liste = (v: unknown) => (Array.isArray(v) ? v.filter(x => x && typeof x === 'object') as Record<string, unknown>[] : [])
  return {
    maj: texteSur(t.maj),
    version_en_cours: texteSur(t.version_en_cours),
    versions: liste(t.versions)
      .filter(v => typeof v.nom === 'string')
      .map(v => ({
        nom: v.nom as string,
        titre: texteSur(v.titre),
        statut: texteSur(v.statut),
        objectif: texteSur(v.objectif),
        fonctionnalites: liste(v.fonctionnalites).filter(f => typeof f.titre === 'string').map(f => ({ titre: f.titre as string, etat: texteSur(f.etat) })),
      })),
    questions: liste(t.questions).filter(q => typeof q.texte === 'string').map(q => ({ num: texteSur(q.num), texte: q.texte as string, defaut: texteSur(q.defaut) })),
    tests: liste(t.tests).filter(x => typeof x.titre === 'string').map(x => ({ titre: x.titre as string, comment: texteSur(x.comment), quand: texteSur(x.quand) })),
  }
}

const lireProjet = async ($: any, dossier: string): Promise<Snapshot> => {
  const eq = joindre(dossier, '.equipe')
  const nom = dossier.split(/[\\/]/).filter(Boolean).pop() ?? dossier
  const vide: Snapshot = {
    projet: nom, lu: Date.now(), incrementEnCours: '', perimetreDepart: '', us: [], epics: [], usParVersion: {}, tableau: null,
    questions: [], checklist: [], journal: [], abouti: '', versions: [], tags: [], erreur: null,
  }
  if (!(await $.fs.exists(eq))) return { ...vide, erreur: `Pas de dossier .equipe/ dans ${dossier}` }

  let tableau: Tableau | null = null
  try {
    const brut = await lire($, joindre(eq, 'tableau.json'))
    if (brut.trim() !== '') tableau = normaliserTableau(JSON.parse(brut))
  } catch {
    tableau = null
  }

  const [backlog, vision, questions, checklist, journal] = await Promise.all([
    lire($, joindre(eq, 'backlog.md')),
    lire($, joindre(eq, 'vision.md')),
    lire($, joindre(eq, 'questions.md')),
    lire($, joindre(eq, 'checklist-manuelle.md')),
    lire($, joindre(eq, 'journal.md')),
  ])

  // Incrément en cours et périmètre de départ
  const inc = backlog.match(/Incrément en cours\s*:\s*\*\*([^*]+)\*\*/i)
  const incrementEnCours = inc ? (inc[1] ?? '').trim() : sansMarkdown(champ(backlog, 'Incrément en cours')).slice(0, 120)
  const per = backlog.match(/Périmètre de départ[^:]*:\s*([^\n(]+)/i)
  const perimetreDepart = per ? sansMarkdown((per[1] ?? '')).replace(/\*+$/, '').trim() : ''

  // Epics
  const epics: EpicResume[] = []
  for (const bloc of backlog.split(/\n(?=## EPIC-)/).slice(1)) {
    const tete = bloc.match(/^## (EPIC-\d+)\s*-\s*(.+)$/m)
    if (!tete) continue
    epics.push({
      id: (tete[1] ?? ''),
      titre: sansMarkdown((tete[2] ?? '')),
      increment: sansMarkdown(champ(bloc, 'Incrément')),
      statut: sansMarkdown(champ(bloc, 'Statut')),
      us: (champ(bloc, 'US').match(/US-\d+/g) ?? []),
    })
  }

  // User stories
  const us: UsResume[] = []
  const dossierUs = joindre(eq, 'us')
  const fichiers = (await $.fs.list(dossierUs).catch(() => [])) as { name: string; kind: string; mtimeMs: number }[]
  const lus = await Promise.all(
    fichiers
      .filter(f => f.kind === 'file' && /^US-\d+.*\.md$/i.test(f.name))
      .map(async f => ({ f, texte: await lire($, joindre(dossierUs, f.name)) })),
  )
  for (const { f, texte } of lus) {
    const tete = texte.match(/^# (US-\d+)\s*-\s*(.+)$/m)
    us.push({
      id: tete ? (tete[1] ?? '') : f.name.replace(/\.md$/, ''),
      titre: tete ? sansMarkdown((tete[2] ?? '')) : '',
      statut: sansMarkdown(champ(texte, 'Statut')),
      priorite: sansMarkdown(champ(texte, 'Priorité')),
      epic: (champ(texte, 'Epic').match(/EPIC-\d+/) ?? [''])[0],
      modifie: f.mtimeMs,
    })
  }

  // Questions ouvertes pour le sponsor
  const ouvertes = section(questions, /Ouvertes/i)
  const listeQuestions: string[] = []
  // une sous-partie (### ...) dont le titre ou l'introduction dit « répondue » ou « aucune question ouverte » est close
  for (const partie of ouvertes.split(/\n(?=#{3,} )/)) {
    const intro = partie.split(/\n(?=\d+\.\s)/)[0] ?? ''
    if (/répondu|aucune question ouverte|déplacée?s? dans « Répondues »/i.test(intro)) continue
    for (const bloc of partie.split(/\n(?=\d+\.\s)/).slice(/^\d+\.\s/.test(partie.trim()) ? 0 : 1)) {
      const b = bloc.trim()
      if (!/^\d+\.\s/.test(b)) continue
      if (/^\d+\.\s*(Retirée|Abandonnée|Annulée)/i.test(b) || /\*\*Réponse|Réponse d['’]|répondue? le \d{4}/i.test(b)) continue
      listeQuestions.push(sansMarkdown(b.split('\n')[0] ?? '').slice(0, 220))
    }
  }

  // Checklist manuelle non cochée
  // US de chaque version : celles de ses epics, plus celles citées dans une section du backlog
  // dont le titre commence par le nom de la version (« ## V4.1 - ... »)
  const nomDe = (t: string) => (t.trim().split(/[\s(]+/)[0] ?? '').toLowerCase()
  const usParVersion: Record<string, string[]> = {}
  const ajouter = (v: string, id: string) => {
    if (v === '') return
    const l = (usParVersion[v] ??= [])
    if (!l.includes(id)) l.push(id)
  }
  for (const ep of epics) {
    for (const id of ep.us) ajouter(nomDe(ep.increment), id)
    for (const u of us) if (u.epic === ep.id) ajouter(nomDe(ep.increment), u.id)
  }
  for (const bloc of backlog.split(/\n(?=## )/)) {
    const titre = bloc.match(/^## (?!EPIC-)(\S+)/)
    if (!titre) continue
    const v = nomDe(titre[1] ?? '')
    if (!/^(mvp|v\d[\d.]*|abouti)$/.test(v)) continue
    for (const id of bloc.match(/US-\d+/g) ?? []) ajouter(v, id)
  }

  // Seulement ce qui revient au sponsor, pour l'incrément en cours, pas encore coché :
  // - hors des parties « Fait » ;
  // - pas les points confiés au DevOps ou à la recette (« pas le sponsor », « (DevOps », « (recette ») ;
  // - liés à l'incrément en cours : une de ses US citée, ou une partie dont le titre nomme la version.
  const nomCourt = nomDe(incrementEnCours)
  const usCourantes = new Set<string>(usParVersion[nomCourt] ?? [])
  const listeChecklist: string[] = []
  let partie = ''
  for (const l of checklist.split(/\r?\n/)) {
    if (/^#{2,3} /.test(l)) { partie = l; continue }
    if (!/^\s*- \[ \]/.test(l)) continue
    if (/^#{2,3} Fait\b/i.test(partie)) continue
    const texte = sansMarkdown(l.replace(/^\s*- \[ \]\s*/, ''))
    if (/pas le sponsor|\((recette ou DevOps|DevOps|recette)\b/i.test(texte)) continue
    const ids = texte.match(/US-\d+/g) ?? []
    const titreVersion = nomCourt !== '' && new RegExp(`(^|[^a-z0-9.])${nomCourt.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z0-9.]|$)`, 'i').test(partie)
    const courant = ids.some(id => usCourantes.has(id)) || titreVersion || /^v\d/i.test(texte) && texte.toLowerCase().startsWith(nomCourt + '-')
    if (!courant) continue
    const plusTard = /quand (elle|il|ils|elles) (est|sont) livrée?s?|une fois .{0,40}livrée?s?|quand .{0,30} sera livrée?/i.test(texte)
    listeChecklist.push(`${plusTard ? '⏳ ' : ''}${texte.slice(0, 200)}`)
  }

  // Journal : les 5 entrées les plus récentes
  const entrees = journal
    .split(/\r?\n/)
    .map(l => l.replace(/^-\s*/, ''))
    .filter(l => /^\d{4}-\d{2}-\d{2}/.test(l))
  const derniers = entrees
    .map((l, i) => ({ l, i }))
    .sort((a, b) => (a.l.slice(0, 10) === b.l.slice(0, 10) ? b.i - a.i : b.l.slice(0, 10).localeCompare(a.l.slice(0, 10))))
    .slice(0, 5)
    .map(x => sansMarkdown(x.l).slice(0, 240))

  // Définition de « abouti »
  const abouti = section(vision, /abouti/i)
    .split(/\r?\n/)
    .map(l => sansMarkdown(l.replace(/^\s*[-*]\s*/, '')))
    .filter(l => l !== '' && !/^\|/.test(l))
    .join(' · ')
    .slice(0, 900)

  // Roadmap : le tableau de la section Roadmap de vision.md
  const versions: Version[] = []
  for (const ligne of section(vision, /^#{1,3} Roadmap/i).split(/\r?\n/)) {
    if (!/^\|/.test(ligne) || /^\|\s*-/.test(ligne) || /^\|\s*Incrément\s*\|/i.test(ligne)) continue
    const cellules = ligne.split('|').slice(1, -1).map(c => sansMarkdown(c))
    if (cellules.length < 2) continue
    versions.push({
      nom: cellules[0] ?? '',
      ligne: (cellules[1] ?? '').slice(0, 260),
      statut: (cellules[cellules.length - 1] ?? '').slice(0, 120),
    })
  }

  // Versions livrées : tags git
  const tags: string[] = []
  const dossierTags = joindre(dossier, '.git', 'refs', 'tags')
  for (const t of (await $.fs.list(dossierTags).catch(() => [])) as { name: string }[]) tags.push(t.name)
  for (const l of (await lire($, joindre(dossier, '.git', 'packed-refs'))).split(/\r?\n/)) {
    const m = l.match(/refs\/tags\/(\S+)$/)
    if (m && !tags.includes((m[1] ?? ''))) tags.push((m[1] ?? ''))
  }
  const cle = (t: string) => t.replace(/^v/, '').split('.').map(n => n.padStart(4, '0')).join('.')
  tags.sort((a, b) => cle(a).localeCompare(cle(b)))

  return {
    ...vide, incrementEnCours, perimetreDepart, us, epics,
    questions: listeQuestions, checklist: listeChecklist, journal: derniers, abouti, versions, tags, usParVersion, tableau,
  }
}

// ---------- repérer le projet du fil ----------

const projetDans = async ($: any, texte: string): Promise<string | null> => {
  // Un chemin absolu vers un projet (les briefs d'agents en donnent toujours un)
  const chemin = texte.match(/([A-Za-z]:[\\/](?:[^\\/\s`'"]+[\\/])*?)\.equipe\b/)
  if (chemin) return (chemin[1] ?? '').replace(/[\\/]+$/, '')
  const racine = await dossierProjets($)
  if (racine) {
    const echappe = racine.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\\\\\\\\|\//g, '[\\\\/]')
    const dansRacine = texte.match(new RegExp(`${echappe}[\\\\/]([A-Za-z0-9._-]+)`, 'i'))
    if (dansRacine && !(dansRacine[1] ?? '').startsWith('_wt')) return joindre(racine, dansRacine[1] ?? '')
  }
  // /equipe <projet> ...
  const cmd = texte.match(/^\s*\/equipe(?:-agile:equipe)?\s+("?)([^\s"]+)\1/i)
  if (cmd) {
    const nom = (cmd[2] ?? '')
    if (/^[A-Za-z]:[\\/]/.test(nom)) return nom.replace(/[\\/]+$/, '')
    const racineCmd = await dossierProjets($)
    if (!racineCmd) return null
    const candidat = joindre(racineCmd, nom)
    if (await $.fs.exists(joindre(candidat, '.equipe'))) return candidat
  }
  return null
}

const definirProjet = async ($: any, dossier: string | null) => {
  if (!dossier) return
  const actuel = await lireProjetCourant($)
  if (actuel === dossier) return
  if (!(await $.fs.exists(joindre(dossier, '.equipe')))) return
  await $.state.set(R_PROJET, dossier)
  await rafraichir($)
}

// Retrouver le projet dans l'historique du fil (lecture locale, aucun appel au modèle)
const devinerProjet = async ($: any): Promise<string | null> => {
  const messages = await $.session.messages({ last: 400 }).catch(() => [])
  if (!Array.isArray(messages)) return null
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i] as { text?: string; toolUses?: unknown[] }
    const textes = [m.text ?? '', ...(m.toolUses ?? []).map(t => { try { return JSON.stringify(t) } catch { return '' } })]
    for (const t of textes) {
      // dans du JSON, les antislashs sont doublés : on les ramène à un seul
      const brut = t.replace(/\\\\/g, '\\')
      const trouve = await projetDans($, brut)
      if (trouve && (await $.fs.exists(joindre(trouve, '.equipe')))) return trouve
    }
  }
  return null
}

// Les projets /equipe du dossier des projets, pour le choix manuel
const listerCandidats = async ($: any): Promise<string[]> => {
  const racineListe = await dossierProjets($)
  if (!racineListe) return []
  const entrees = (await $.fs.list(racineListe).catch(() => [])) as { name: string; kind: string }[]
  const res: string[] = []
  for (const en of entrees) {
    if (en.kind !== 'dir' || en.name.startsWith('_') || en.name.startsWith('.')) continue
    const d = joindre(racineListe, en.name)
    if (await $.fs.exists(joindre(d, '.equipe'))) res.push(d)
  }
  return res
}

const rafraichir = async ($: any) => {
  let dossier = await lireProjetCourant($)
  if (!dossier) {
    dossier = await devinerProjet($)
    if (dossier) await $.state.set(R_PROJET, dossier)
  }
  if (!dossier) {
    await $.state.set(R_CANDIDATS, await listerCandidats($))
    return
  }
  const s = await lireProjet($, dossier)
  await $.state.set(R_SNAPSHOT, s)
}

// Les agents suivis qui ne tournent plus : relu dans la liste des agents de la session
const synchroniserAgents = async ($: any) => {
  const suivis = await lireAgents($)
  if (!suivis.some(a => a.statut === 'en cours')) return
  const actuels = (await $.agent.list().catch(() => [])) as { id: string; status: string }[]
  const etat = new Map(actuels.map(a => [a.id, a.status]))
  const liste = await lireAgents($)
  await $.state.set(R_AGENTS,
    liste.map((a): AgentEnCours => {
      if (a.statut !== 'en cours') return a
      const st = etat.get(a.id)
      if (st === 'pending' || st === 'running' || st === 'waiting') return a
      const statut = st === 'failed' ? 'échoué' : st === 'killed' ? 'arrêté' : 'terminé'
      return { ...a, statut, fin: Date.now() }
    }),
  )
}

// ---------- dessin ----------

const depuis = (ms: number) => {
  const s = Math.max(0, Math.round((Date.now() - ms) / 1000))
  if (s < 60) return `${s} s`
  const m = Math.round(s / 60)
  if (m < 60) return `${m} min`
  const h = Math.round(m / 60)
  if (h < 48) return `${h} h`
  return `${Math.round(h / 24)} j`
}

// Le nom court d'une version : son premier mot (« V4.1 », « MVP », « Abouti »)
const court = (t: string) => (t.trim().split(/[\s(]+/)[0] ?? '').toLowerCase()

const ORDRE = ['En dev', 'À recetter', 'Recette KO', 'Recette OK', 'Bloquée']

export const register: Register = on => {
  let minuterie: { cancel: () => void } | null = null

  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'roadmap', description: "Ouvre ou ferme le panneau de l'équipe (travail en cours et roadmap)" })
    minuterie = $.clock.every(15000, () => {
      void (async () => {
        await synchroniserAgents($)
        const ouvert = (await $.ui.panes()).some(p => p.id === PANE)
        if (ouvert) await rafraichir($)
      })()
    })
    $.ui.status(undefined)
    void rafraichir($)
    return next(e)
  })

  on('command.run', { command: 'roadmap' }, async $ => {
    const ouvert = (await $.ui.panes()).some(p => p.id === PANE)
    if (ouvert) {
      await $.ui.close({ id: PANE })
      return { text: 'Panneau de l’équipe fermé.' }
    }
    await rafraichir($)
    await $.ui.open({ id: PANE, title: TITRE })
    const dossier = await lireProjetCourant($)
    return { text: dossier ? 'Panneau de l’équipe ouvert.' : 'Panneau ouvert : aucun projet /equipe repéré dans ce fil pour l’instant.' }
  })


  // Le projet du fil : la commande /equipe tapée par le sponsor
  on('prompt.submit', async ($, e, next) => {
    if (/^\s*\/equipe/i.test(e.text)) {
      const dossier = await projetDans($, e.text)
      if (dossier) {
        await definirProjet($, dossier)
        void $.ui.open({ id: PANE, title: TITRE })
      }
    }
    return next(e)
  })

  // Les agents lancés par le chef de projet : au lancement...
  on('agent.spawn', async ($, e, next) => {
    const res = await next(e)
    if (!e.parentAgentId) {
      await definirProjet($, await projetDans($, e.prompt))
      if (res.agentId) {
        const agent: AgentEnCours = {
          id: res.agentId,
          type: e.subagentType.replace(/^equipe-agile:/, ''),
          description: e.description,
          us: (e.prompt.match(/US-\d+/) ?? [null])[0],
          debut: Date.now(),
          fin: null,
          statut: 'en cours',
        }
        const liste = await lireAgents($)
        await $.state.set(R_AGENTS, [...liste.filter(a => a.statut === 'en cours' || Date.now() - (a.fin ?? 0) < 3_600_000), agent].slice(-30))
      }
    }
    return res
  })

  // ... et à la fin de leur travail (la fin de tour de l'agent)
  on('turn.complete', async ($, e, next) => {
    const res = await next(e)
    const id = (e as { agentId?: string }).agentId
    if (id) {
      const suivis = await lireAgents($)
      if (suivis.some(a => a.id === id && a.statut === 'en cours')) {
        await synchroniserAgents($)
        void rafraichir($)
      }
    }
    return res
  })

  // Un bouton au-dessus de la zone de saisie pour ouvrir ou fermer le panneau
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const dossier = await lireProjetCourant($)
    if (!dossier || (e.props as { hasSurvey?: boolean }).hasSurvey) return next(e)
    const { Box, Button } = $.ui.resolve(e)
    const ouvertP = (await $.ui.panes()).some(p => p.id === PANE)
    const nom = dossier.split(/[\\/]/).filter(Boolean).pop() ?? dossier
    return (
      <Box>
        <Button
          key="equipe-panneau"
          plain
          onPress={async () => {
            if ((await $.ui.panes()).some(p => p.id === PANE)) {
              await $.ui.close({ id: PANE })
            } else {
              await rafraichir($)
              await $.ui.open({ id: PANE, title: TITRE })
            }
            $.ui.invalidate('ui.render')
          }}
        >
          {ouvertP ? `▣ Masquer le panneau équipe · ${nom}` : `▣ Panneau équipe · ${nom}`}
        </Button>
      </Box>
    )
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text, Button, Progress } = $.ui.resolve(e)
    const s = await lireSnapshot($)
    const onglet = await lireVue($)
    const liste = await lireAgents($)
    const large = (e.props as { bodyColumns?: number }).bodyColumns ?? 60

    const onglets = (
      <Box flexDirection="row" gap={1}>
        <Button key="tab-encours" variant={onglet === 'encours' ? 'primary' : 'secondary'} onPress={() => $.state.set(R_VUE, 'encours')}>En cours</Button>
        <Button key="tab-roadmap" variant={onglet === 'roadmap' ? 'primary' : 'secondary'} onPress={() => $.state.set(R_VUE, 'roadmap')}>Roadmap</Button>
        <Button key="rafraichir" plain onPress={() => rafraichir($)}>↻</Button>
      </Box>
    )

    if (!s) {
      const candidats: string[] = (await $.state.get(R_CANDIDATS)).value ?? []
      return (
        <Box flexDirection="column" gap={1}>
          {onglets}
          <Text dimColor>Aucun projet /equipe repéré dans ce fil. Choisis celui de ce fil (une fois pour toutes) :</Text>
          {candidats.length === 0 && <Text dimColor>Aucun projet avec un dossier .equipe/ trouvé.</Text>}
          {candidats.map(c => (
            <Button key={`choix:${c}`} onPress={async () => { await $.state.set(R_PROJET, c); await rafraichir($) }}>
              {c.split(/[\\/]/).pop() ?? c}
            </Button>
          ))}
        </Box>
      )
    }
    if (s.erreur) {
      return (
        <Box flexDirection="column" gap={1}>
          {onglets}
          <Text color="error">{s.erreur}</Text>
        </Box>
      )
    }

    const tete = (
      <Box flexDirection="column">
        <Text bold>{s.projet}</Text>
        <Text dimColor>Lu il y a {depuis(s.lu)}</Text>
      </Box>
    )

    // ----- briques de mise en page, dans l'esprit du panneau de contexte -----
    const ouvert: string | null = (await $.state.get(R_DEPLIE)).value ?? null
    const basculer = (cle: string) => $.state.set(R_DEPLIE, ouvert === cle ? null : cle)
    const fleche = (cle: string) => (ouvert === cle ? '▾' : '›')
    const coupe = (t: string, n: number) => (t.length > n ? t.slice(0, n - 1) + '…' : t)
    const place = Math.max(18, large - 14)
    const filet = <Box height={1} />
    const titreSection = (t: string) => <Text size="footnote" weight="medium" dimColor>{t}</Text>
    // une ligne : libellé à gauche (cliquable si cle), valeur à droite
    const ligne = (k: string, libelle: string, valeur: string, cle?: string, couleur?: 'warning') => (
      <Box key={k} flexDirection="row" justifyContent="space-between" alignItems="center">
        {cle
          ? <Button key={`b:${k}`} plain onPress={() => basculer(cle)}><Text color={couleur}>{libelle}</Text> <Text dimColor>{fleche(cle)}</Text></Button>
          : <Text color={couleur}>{libelle}</Text>}
        <Text dimColor tabular>{valeur}</Text>
      </Box>
    )
    const detail = (lignes: string[]) => (
      <Box flexDirection="column" paddingLeft={3} gap={0}>
        {lignes.map(l => <Text size="footnote" dimColor>{l}</Text>)}
      </Box>
    )
    const entete = (
      <Box flexDirection="column">
        <Text size="heading" weight="semibold">{s.projet}</Text>
        <Text size="footnote" dimColor>Lu il y a {depuis(s.lu)}</Text>
      </Box>
    )

    if (onglet === 'roadmap' && s.tableau?.versions && s.tableau.versions.length > 0) {
      const tv = s.tableau.versions
      const iconeV = (st?: string) => (st === 'livree' ? '✓' : st === 'en_cours' ? '●' : '○')
      const iconeF = (et?: string) => (et === 'livree' ? '✓' : et === 'en_dev' ? '⚙' : '○')
      const blocVersion = (v: (typeof tv)[number], ouverte: boolean) => {
        const f = v.fonctionnalites ?? []
        const faites = f.filter(x => x.etat === 'livree').length
        return (
          <Box flexDirection="column" gap={0}>
            {ligne(`tv:${v.nom}`, `${iconeV(v.statut)}  ${v.nom}${v.titre ? ` - ${v.titre}` : ''}`, f.length > 0 ? `${faites}/${f.length}` : '', `tv:${v.nom}`)}
            {ouverte && (
              <Box flexDirection="column" paddingLeft={3} gap={0}>
                {v.objectif && <Text size="footnote" dimColor>{v.objectif}</Text>}
                {f.map(x => <Text size="footnote">{iconeF(x.etat)}  {x.titre}</Text>)}
              </Box>
            )}
          </Box>
        )
      }
      const enCoursV = tv.filter(v => v.statut === 'en_cours')
      const aVenirV = tv.filter(v => v.statut !== 'en_cours' && v.statut !== 'livree')
      const livreesV = tv.filter(v => v.statut === 'livree').reverse()
      return (
        <Box flexDirection="column" gap={1}>
          {onglets}
          {entete}
          {filet}
          {enCoursV.length > 0 && (
            <Box flexDirection="column" gap={1}>
              {titreSection('Version en cours')}
              {enCoursV.map(v => blocVersion(v, ouvert !== `tv:${v.nom}`))}
            </Box>
          )}
          {aVenirV.length > 0 && (
            <Box flexDirection="column" gap={1}>
              {titreSection('Ensuite')}
              {aVenirV.map(v => blocVersion(v, ouvert === `tv:${v.nom}`))}
            </Box>
          )}
          {livreesV.length > 0 && (
            <Box flexDirection="column" gap={1}>
              {titreSection('Déjà livré')}
              {livreesV.map(v => blocVersion(v, ouvert === `tv:${v.nom}`))}
            </Box>
          )}
          <Text size="footnote" dimColor>✓ fait · ⚙ en développement · ○ à faire{s.tableau.maj ? `  ·  mis à jour ${s.tableau.maj}` : ''}</Text>
        </Box>
      )
    }

    if (onglet === 'roadmap') {
      const iCourant = s.versions.findIndex(v => s.incrementEnCours !== '' && court(v.nom) === court(s.incrementEnCours))
      const infos = s.versions.map((v, i) => {
        const eps = s.epics.filter(ep => court(ep.increment) === court(v.nom))
        const idsV = (s.usParVersion ?? {})[court(v.nom)] ?? []
        const usV = s.us.filter(u => idsV.includes(u.id) || eps.some(ep => ep.id === u.epic || ep.us.includes(u.id)))
        const finies = usV.filter(u => /Terminée/i.test(u.statut)).length
        const etat = iCourant >= 0
          ? (i < iCourant ? 'livree' : i === iCourant ? 'encours' : 'avenir')
          : (/livr/i.test(v.statut) ? 'livree' : /en cours/i.test(v.statut) ? 'encours' : 'avenir')
        return { v, eps, usV, finies, etat }
      })
      const rangee = (x: (typeof infos)[number], icone: string) => (
        <Box flexDirection="column" gap={0}>
          {ligne(`v:${x.v.nom}`, `${icone}  ${coupe(x.v.nom, place)}`, x.usV.length > 0 ? `${x.finies}/${x.usV.length}` : '', `v:${x.v.nom}`)}
          {ouvert === `v:${x.v.nom}` && detail([x.v.ligne, ...x.eps.map(ep => `${ep.id} · ${ep.titre}`)])}
        </Box>
      )
      const courant = infos.find(x => x.etat === 'encours')
      const livrees = infos.filter(x => x.etat === 'livree')
      const aVenir = infos.filter(x => x.etat === 'avenir')
      return (
        <Box flexDirection="column" gap={1}>
          {onglets}
          {entete}
          {filet}
          {courant && (
            <Box flexDirection="column" gap={1}>
              {titreSection('Version en cours')}
              {ligne('cour', coupe(courant.v.nom, place + 4), '', `v:${courant.v.nom}`)}
              {courant.usV.length > 0 && <Progress label={`${courant.finies} US terminées sur ${courant.usV.length}`} value={courant.finies} max={courant.usV.length} />}
              {ouvert === `v:${courant.v.nom}` && detail([courant.v.ligne, ...courant.eps.map(ep => `${ep.id} · ${ep.titre}`)])}
            </Box>
          )}
          {courant && filet}
          {aVenir.length > 0 && (
            <Box flexDirection="column" gap={1}>
              {titreSection('À venir')}
              {aVenir.map(x => rangee(x, '○'))}
            </Box>
          )}
          {aVenir.length > 0 && filet}
          {livrees.length > 0 && (
            <Box flexDirection="column" gap={1}>
              {titreSection('Livrées')}
              {livrees.map(x => rangee(x, '✓'))}
            </Box>
          )}
          {livrees.length > 0 && filet}
          {s.tags.length > 0 && <Text size="footnote" dimColor>Versions taguées : {s.tags.join('  ·  ')}</Text>}
          {s.versions.length === 0 && <Text dimColor>Pas de tableau de roadmap dans vision.md.</Text>}
        </Box>
      )
    }

    // ----- Onglet « En cours » -----
    const incrEpics = s.epics.filter(ep => s.incrementEnCours !== '' && court(s.incrementEnCours) === court(ep.increment))
    const idsIncr = (s.usParVersion ?? {})[court(s.incrementEnCours)] ?? []
    const usIncr = s.us.filter(u => idsIncr.includes(u.id) || incrEpics.some(ep => ep.id === u.epic || ep.us.includes(u.id)))
    const finies = usIncr.filter(u => /Terminée/i.test(u.statut)).length
    const mustRestantes = usIncr.filter(u => /Must/i.test(u.priorite) && !/Terminée/i.test(u.statut)).length
    const actifs = liste.filter(a => a.statut === 'en cours')
    const recents = liste.filter(a => a.statut !== 'en cours').slice(-5).reverse()
    const depart = (s.perimetreDepart.match(/\d+/) ?? [''])[0]
    const derive = depart !== '' && Number(depart) > 0 ? Math.round(((usIncr.length - Number(depart)) / Number(depart)) * 100) : null
    const lots = ORDRE.map(st => ({ st, lot: s.us.filter(u => u.statut.toLowerCase().startsWith(st.toLowerCase())) })).filter(x => x.lot.length > 0)

    return (
      <Box flexDirection="column" gap={1}>
        {onglets}
        {entete}
        {filet}

        <Box flexDirection="column" gap={1}>
          {titreSection('Incrément en cours')}
          <Text weight="semibold">{(() => { const v = s.tableau?.versions?.find(x => x.statut === 'en_cours'); return v ? `${v.nom}${v.titre ? ` - ${v.titre}` : ''}` : (s.incrementEnCours !== '' ? s.incrementEnCours : 'Inconnu') })()}</Text>
          {usIncr.length > 0 && <Progress label={`${finies} US terminées sur ${usIncr.length}`} value={finies} max={usIncr.length} />}
          {ligne('must', 'Must restantes', String(mustRestantes))}
          {derive !== null && ligne('perim', 'Périmètre (départ → aujourd\'hui)', `${depart} → ${usIncr.length}  ${derive >= 0 ? '+' : ''}${derive} %`, undefined, derive > 50 ? 'warning' : undefined)}
        </Box>
        {filet}

        <Box flexDirection="column" gap={1}>
          {titreSection('Équipe')}
          {ligne('ag', 'Agents au travail', String(actifs.length), recents.length > 0 ? '§agents' : undefined)}
          {actifs.length > 0 && detail(actifs.map(a => `${a.type}${a.us ? ` · ${a.us}` : ''} · depuis ${depuis(a.debut)}`))}
          {ouvert === '§agents' && detail(recents.map(a => `${a.statut === 'terminé' ? '✓' : '✗'} ${a.type}${a.us ? ` · ${a.us}` : ''} · il y a ${depuis(a.fin ?? a.debut)}`))}
        </Box>
        {filet}

        <Box flexDirection="column" gap={1}>
          {titreSection('User stories en mouvement')}
          {lots.length === 0 && <Text dimColor>Aucune</Text>}
          {lots.map(({ st, lot }) => (
            <Box flexDirection="column" gap={0}>
              {ligne(`us:${st}`, st, String(lot.length), `§us:${st}`, st === 'Recette KO' || st === 'Bloquée' ? 'warning' : undefined)}
              {ouvert === `§us:${st}` && detail(lot.map(u => `${u.id} · ${coupe(u.titre, place)} · ${depuis(u.modifie)}`))}
            </Box>
          ))}
        </Box>
        {filet}

        <Box flexDirection="column" gap={1}>
          {titreSection('Pour toi')}
          {s.tableau ? (
            <Box flexDirection="column" gap={1}>
              {ligne('q', 'Questions qui attendent ta réponse', String((s.tableau.questions ?? []).length), (s.tableau.questions ?? []).length > 0 ? '§q' : undefined)}
              {ouvert === '§q' && (
                <Box flexDirection="column" paddingLeft={3} gap={1}>
                  {(s.tableau.questions ?? []).map(q => (
                    <Box flexDirection="column">
                      <Text size="footnote">{q.num !== undefined ? `${q.num}. ` : ''}{q.texte}</Text>
                      {q.defaut && <Text size="footnote" dimColor>Sans réponse : {q.defaut}</Text>}
                    </Box>
                  ))}
                </Box>
              )}
              {ligne('t', 'Tests à faire toi-même', `${(s.tableau.tests ?? []).filter(x => (x.quand ?? 'maintenant') === 'maintenant').length}${(s.tableau.tests ?? []).some(x => (x.quand ?? 'maintenant') !== 'maintenant') ? `  (+${(s.tableau.tests ?? []).filter(x => (x.quand ?? 'maintenant') !== 'maintenant').length} plus tard)` : ''}`, (s.tableau.tests ?? []).length > 0 ? '§t' : undefined)}
              {ouvert === '§t' && (
                <Box flexDirection="column" paddingLeft={3} gap={1}>
                  {(s.tableau.tests ?? []).map(x => (
                    <Box flexDirection="column">
                      <Text size="footnote" weight="medium">{(x.quand ?? 'maintenant') === 'maintenant' ? '☐' : '⏳'}  {x.titre}</Text>
                      {x.comment && <Text size="footnote" dimColor>{x.comment}</Text>}
                      {(x.quand ?? 'maintenant') !== 'maintenant' && <Text size="footnote" dimColor>Quand : {x.quand}</Text>}
                    </Box>
                  ))}
                </Box>
              )}
            </Box>
          ) : (
            <Box flexDirection="column" gap={1}>
              {ligne('q', 'Questions ouvertes', String(s.questions.length), s.questions.length > 0 ? '§q' : undefined)}
              {ouvert === '§q' && detail(s.questions)}
              {ligne('t', 'Tests à faire toi-même', String(s.checklist.length), s.checklist.length > 0 ? '§t' : undefined)}
              {ouvert === '§t' && detail(s.checklist.slice(0, 12))}
              <Text size="footnote" dimColor>Ce projet n'a pas encore de tableau.json : ces listes sont devinées et peuvent être périmées. Il sera créé au prochain /equipe.</Text>
            </Box>
          )}
          {ligne('j', 'Décidé sans toi (journal)', String(s.journal.length), s.journal.length > 0 ? '§j' : undefined)}
          {ouvert === '§j' && detail(s.journal)}
        </Box>
      </Box>
    )
  })
}
