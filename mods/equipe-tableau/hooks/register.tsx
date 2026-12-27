import type { Register } from 'claude-code'

import type { AgentEnCours, EpicResume, Snapshot, Tableau, UsResume, Version } from '../types'

// Panel for the /equipe mode: reads the .equipe/ files of this thread's project.
// No model call: everything is read from disk or seen in passing (agent
// launches and reports).

const PANE = 'equipe'

// The user's settings (~/.claude/equipe-agile/reglages.md): projects folder and language.
// Labels in English and French are both accepted (the template was French before v14).
type Reglages = { dossier: string | null; fr: boolean }
let reglagesCache: Reglages | undefined
const lireReglages = async ($: any): Promise<Reglages> => {
  if (reglagesCache !== undefined) return reglagesCache
  const res: Reglages = { dossier: null, fr: false }
  const maison = (await $.env.get('USERPROFILE')) ?? (await $.env.get('HOME')) ?? ''
  const config = (await $.env.get('CLAUDE_CONFIG_DIR')) ?? (maison !== '' ? joindre(maison, '.claude') : '')
  let trouve = false
  if (config !== '') {
    try {
      const texte: string = await $.fs.read(joindre(config, 'equipe-agile', 'reglages.md'))
      trouve = true
      const m = texte.match(/(?:Projects folder|Dossier des projets)\*{0,2}\s*:\s*`?([^`\n<]+?)`?\s*$/im)
      const val = m ? (m[1] ?? '').trim() : ''
      if (val !== '' && !val.startsWith('<')) res.dossier = val
      const l = texte.match(/(?:Language|Langue)\*{0,2}\s*:\s*`?([^`\n<(]*)/im)
      const langue = l ? (l[1] ?? '').trim() : ''
      // no Language line in an old French settings file: French
      res.fr = langue !== '' ? /^fr/i.test(langue) : /Dossier des projets/i.test(texte)
    } catch {
      // no settings: make do with the paths seen in the thread
    }
  }
  // cache only once the file has been read, so a settings file created later is picked up
  if (trouve) reglagesCache = res
  return res
}
const dossierProjets = async ($: any): Promise<string | null> => (await lireReglages($)).dossier

// Panel labels, in English and French
const EN = {
  titre: 'Team',
  cmdDesc: 'Open or close the team panel (work in progress and roadmap)',
  ferme: 'Team panel closed.',
  ouvert: 'Team panel open.',
  ouvertSans: 'Panel open: no /equipe project found in this thread yet.',
  masquer: 'Hide team panel',
  panneau: 'Team panel',
  ongletEnCours: 'In progress',
  ongletRoadmap: 'Roadmap',
  aucunProjet: 'No /equipe project found in this thread. Pick the one for this thread (once and for all):',
  aucunCandidat: 'No project with a .equipe/ folder found.',
  pasDeDossier: (d: string) => `No .equipe/ folder in ${d}`,
  luIlYa: (t: string) => `Read ${t} ago`,
  versionEnCours: 'Current version',
  ensuite: 'Next',
  dejaLivre: 'Already shipped',
  legende: '✓ done · ⚙ in development · ○ to do',
  majLe: (t: string) => `updated ${t}`,
  usTerminees: (n: number, total: number) => `${n} of ${total} stories done`,
  usRestantes: (n: number, total: number) => `${n} of ${total} stories left`,
  fonctionnalites: (n: number, total: number) => `${n} of ${total} features done`,
  usDeLaVersion: 'User stories of this version',
  nonRangees: (_n: number) => 'Under no feature: ',
  usRestantesCourt: (n: number, total: number) => `${n} left of ${total}`,
  aVenir: 'Upcoming',
  livrees: 'Shipped',
  tags: 'Tagged versions: ',
  pasDeRoadmap: 'No roadmap table in vision.md.',
  incrementEnCours: 'Current version',
  inconnu: 'Unknown',
  objectif: 'Goal',
  signe: 'Success sign',
  envois: 'Releases',
  envoisVal: (n: number, paquet?: string, date?: string) => `${n}${paquet ? `, last ${paquet}` : ''}${date ? ` (${date})` : ''}`,
  equipe: 'Team',
  agents: 'Agents at work',
  depuis: (t: string) => `for ${t}`,
  ilYa: (t: string) => `${t} ago`,
  usEnMouvement: 'User stories in motion',
  aucune: 'None',
  pourToi: 'For you',
  taches: 'Tasks',
  tachesToi: 'Tasks only you can do',
  tachesEquipe: "The team's tasks",
  toi: 'You: ',
  fbEnAttente: 'Pending feedback',
  fbTraites: 'Feedback handled',
  mtTitre: 'Message to testers',
  mtEnvoye: 'sent',
  mtAEnvoyer: 'to send',
  copier: 'Copy',
  questionsAttente: 'Questions waiting for your answer',
  sansReponse: 'Without an answer: ',
  tests: 'Tests to do yourself',
  plusTard: (n: number) => `(+${n} later)`,
  quand: 'When: ',
  questionsOuvertes: 'Open questions',
  devine: 'This project has no tableau.json yet: these lists are guessed and may be out of date. It will be created at the next /equipe.',
  journal: 'Decided without you (log)',
  jours: 'd',
  statuts: { dev: 'In dev', arecetter: 'Ready for QA', ko: 'QA failed', ok: 'QA passed', bloquee: 'Blocked' },
}
const FR: typeof EN = {
  titre: 'Équipe',
  cmdDesc: "Ouvre ou ferme le panneau de l'équipe (travail en cours et roadmap)",
  ferme: 'Panneau de l’équipe fermé.',
  ouvert: 'Panneau de l’équipe ouvert.',
  ouvertSans: 'Panneau ouvert : aucun projet /equipe repéré dans ce fil pour l’instant.',
  masquer: 'Masquer le panneau équipe',
  panneau: 'Panneau équipe',
  ongletEnCours: 'En cours',
  ongletRoadmap: 'Roadmap',
  aucunProjet: 'Aucun projet /equipe repéré dans ce fil. Choisis celui de ce fil (une fois pour toutes) :',
  aucunCandidat: 'Aucun projet avec un dossier .equipe/ trouvé.',
  pasDeDossier: (d: string) => `Pas de dossier .equipe/ dans ${d}`,
  luIlYa: (t: string) => `Lu il y a ${t}`,
  versionEnCours: 'Version en cours',
  ensuite: 'Ensuite',
  dejaLivre: 'Déjà livré',
  legende: '✓ fait · ⚙ en développement · ○ à faire',
  majLe: (t: string) => `mis à jour ${t}`,
  usTerminees: (n: number, total: number) => `${n} US terminées sur ${total}`,
  usRestantes: (n: number, total: number) => `${n} US restantes sur ${total}`,
  fonctionnalites: (n: number, total: number) => `${n} fonctionnalités faites sur ${total}`,
  usDeLaVersion: 'User stories de la version',
  nonRangees: (n: number) => (n === 1 ? 'Non rangée : ' : 'Non rangées : '),
  usRestantesCourt: (n: number, total: number) => `${n} restantes sur ${total}`,
  aVenir: 'À venir',
  livrees: 'Livrées',
  tags: 'Versions taguées : ',
  pasDeRoadmap: 'Pas de tableau de roadmap dans vision.md.',
  incrementEnCours: 'Version en cours',
  inconnu: 'Inconnu',
  objectif: 'Objectif',
  signe: 'Signe d\'atteinte',
  envois: 'Envois',
  envoisVal: (n: number, paquet?: string, date?: string) => `${n}${paquet ? `, dernier ${paquet}` : ''}${date ? ` (${date})` : ''}`,
  equipe: 'Équipe',
  agents: 'Agents au travail',
  depuis: (t: string) => `depuis ${t}`,
  ilYa: (t: string) => `il y a ${t}`,
  usEnMouvement: 'User stories en mouvement',
  aucune: 'Aucune',
  pourToi: 'Pour toi',
  taches: 'Tâches',
  tachesToi: 'Tâches à faire toi-même',
  tachesEquipe: "Tâches de l'équipe",
  toi: 'Toi : ',
  fbEnAttente: 'Retours en attente',
  fbTraites: 'Retours traités',
  mtTitre: 'Message aux testeurs',
  mtEnvoye: 'envoyé',
  mtAEnvoyer: 'à envoyer',
  copier: 'Copier',
  questionsAttente: 'Questions qui attendent ta réponse',
  sansReponse: 'Sans réponse : ',
  tests: 'Tests à faire toi-même',
  plusTard: (n: number) => `(+${n} plus tard)`,
  quand: 'Quand : ',
  questionsOuvertes: 'Questions ouvertes',
  devine: "Ce projet n'a pas encore de tableau.json : ces listes sont devinées et peuvent être périmées. Il sera créé au prochain /equipe.",
  journal: 'Décidé sans toi (journal)',
  jours: 'j',
  statuts: { dev: 'En dev', arecetter: 'À recetter', ko: 'Recette KO', ok: 'Recette OK', bloquee: 'Bloquée' },
}
const textes = async ($: any) => ((await lireReglages($)).fr ? FR : EN)

// User story statuses in English and French (the panel groups them under one label)
const STATUTS: { cle: keyof typeof EN.statuts; re: RegExp }[] = [
  { cle: 'dev', re: /^(in dev|en dev)/i },
  { cle: 'arecetter', re: /^(ready for qa|à recetter|a recetter)/i },
  { cle: 'ko', re: /^(qa failed|recette ko)/i },
  { cle: 'ok', re: /^(qa passed|recette ok)/i },
  { cle: 'bloquee', re: /^(blocked|bloquée|bloquee)/i },
]
const TERMINEE = /^(done|terminée|terminee)\b/i

const R_PROJET = { plugin: 'equipe-tableau', key: 'projet' } as const
const R_AGENTS = { plugin: 'equipe-tableau', key: 'agents' } as const
const R_VUE = { plugin: 'equipe-tableau', key: 'vue' } as const
const R_SNAPSHOT = { plugin: 'equipe-tableau', key: 'snapshot' } as const
const R_CANDIDATS = { plugin: 'equipe-tableau', key: 'candidats' } as const
const R_DEPLIE = { plugin: 'equipe-tableau', key: 'deplie' } as const
const R_DEPLIE_F = { plugin: 'equipe-tableau', key: 'deplieF' } as const


const lireProjetCourant = async ($: any): Promise<string | null> => (await $.state.get(R_PROJET)).value ?? null
const lireAgents = async ($: any): Promise<AgentEnCours[]> => (await $.state.get(R_AGENTS)).value ?? []
const lireVue = async ($: any): Promise<'encours' | 'roadmap'> => (await $.state.get(R_VUE)).value ?? 'encours'
const lireSnapshot = async ($: any): Promise<Snapshot | null> => (await $.state.get(R_SNAPSHOT)).value ?? null

// ---------- reading the files ----------

const sep = (dossier: string) => (dossier.includes('/') && !dossier.includes('\\') ? '/' : '\\')
const joindre = (dossier: string, ...parts: string[]) => [dossier.replace(/[\\/]+$/, ''), ...parts].join(sep(dossier))

const champ = (texte: string, nom: string): string => {
  // nom may hold alternatives, e.g. 'Status|Statut'
  const m = texte.match(new RegExp(`^(?:${nom})\\s*:\\s*(.+)$`, 'mi'))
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

// Keep only what has the right shape: a badly written file must not break the panel.
// tableau.json is read with English keys (v14 template) or French keys (older projects),
// and normalized to the internal shape.
const texteSur = (v: unknown): string | undefined => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : undefined)
const statutVersion = (v?: string) => (v === 'shipped' ? 'livree' : v === 'in_progress' ? 'en_cours' : v === 'upcoming' ? 'a_venir' : v)
const etatFonction = (v?: string) => (v === 'shipped' || v === 'done' ? 'livree' : v === 'finished' ? 'faite' : v === 'in_dev' ? 'en_dev' : v === 'todo' ? 'a_faire' : v)
// a finished story, and the real state of a feature: "livree" if the team wrote it,
// otherwise derived from its stories (all done = finished, one started = in dev), whatever state is written
const US_FINIE = /^(done|terminée|terminee|recette ok|qa passed)\b/i
const US_COMMENCEE = /^(en dev|in dev|à recetter|ready for qa|recette ko|qa failed)/i
const etatFonctionnalite = (f: { etat?: string; us?: string[] }, lesUs: { id: string; statut: string }[]): string | undefined => {
  if (f.etat === 'livree') return 'livree'
  const ids = f.us ?? []
  if (ids.length === 0) return f.etat
  const st = ids.map(id => (lesUs.find(u => u.id === id)?.statut ?? '').trim())
  if (st.every(x => US_FINIE.test(x))) return 'faite'
  if (st.some(x => US_FINIE.test(x) || US_COMMENCEE.test(x))) return 'en_dev'
  return f.etat === 'en_dev' ? 'en_dev' : 'a_faire'
}
const fonctionnaliteFaite = (f: { etat?: string; us?: string[] }, lesUs: { id: string; statut: string }[]) =>
  ['livree', 'faite'].includes(etatFonctionnalite(f, lesUs) ?? '')
const quandTest = (v?: string) => (v === undefined || /^(now|maintenant)$/i.test(v) ? 'maintenant' : v)
// tasks of a version: the sponsor's first, then the team's
const etatTache = (v?: string) => (v === 'faite' || v === 'done' ? 'faite' : v === 'en_cours' || v === 'in_progress' ? 'en_cours' : 'a_faire')
const iconeT = (x: { etat: string }) => (x.etat === 'faite' ? '✓' : x.etat === 'en_cours' ? '⚙' : '○')
const normaliserTableau = (brut: unknown): Tableau | null => {
  if (!brut || typeof brut !== 'object' || Array.isArray(brut)) return null
  const t = brut as Record<string, unknown>
  const liste = (v: unknown) => (Array.isArray(v) ? v.filter(x => x && typeof x === 'object') as Record<string, unknown>[] : [])
  const txt = (o: Record<string, unknown>, ...cles: string[]) => {
    for (const c of cles) { const v = texteSur(o[c]); if (v !== undefined) return v }
    return undefined
  }
  return {
    maj: txt(t, 'updated', 'maj'),
    version_en_cours: txt(t, 'current_version', 'version_en_cours'),
    versions: liste(t.versions)
      .filter(v => typeof (v.name ?? v.nom) === 'string')
      .map(v => ({
        nom: txt(v, 'name', 'nom') as string,
        titre: txt(v, 'title', 'titre'),
        statut: statutVersion(txt(v, 'status', 'statut')),
        objectif: txt(v, 'goal', 'objectif'),
        signe: txt(v, 'sign', 'signe'),
        envois: liste(v.releases ?? v.envois).map(e => ({ paquet: txt(e, 'package', 'paquet'), date: txt(e, 'date'), contenu: txt(e, 'content', 'contenu') })),
        fonctionnalites: liste(v.features ?? v.fonctionnalites)
          .filter(f => typeof (f.title ?? f.titre) === 'string')
          .map(f => ({ titre: txt(f, 'title', 'titre') as string, etat: etatFonction(txt(f, 'state', 'etat')), us: ((Array.isArray(f.stories) ? f.stories : Array.isArray(f.us) ? f.us : []) as unknown[]).filter(x => typeof x === 'string') as string[] })),
        taches: liste(v.tasks ?? v.taches).filter(x => typeof (x.title ?? x.titre) === 'string')
          .map(x => ({ titre: txt(x, 'title', 'titre') as string, pour: txt(x, 'for', 'pour') === 'sponsor' ? 'sponsor' : 'equipe', etat: etatTache(txt(x, 'state', 'etat')), comment: txt(x, 'how', 'comment') }))
          .sort((a, b) => Number(b.pour === 'sponsor') - Number(a.pour === 'sponsor')),
      })),
    questions: liste(t.questions)
      .filter(q => typeof (q.text ?? q.texte) === 'string')
      .map(q => ({ num: texteSur(q.num), texte: txt(q, 'text', 'texte') as string, defaut: txt(q, 'default', 'defaut') })),
    tests: liste(t.tests)
      .filter(x => typeof (x.title ?? x.titre) === 'string')
      .map(x => ({ titre: txt(x, 'title', 'titre') as string, comment: txt(x, 'how', 'comment'), quand: quandTest(txt(x, 'when', 'quand')) })),
    feedback: liste(t.feedback)
      .filter(x => typeof (x.text ?? x.texte) === 'string')
      .map(x => ({ texte: txt(x, 'text', 'texte') as string, devenu: txt(x, 'outcome', 'devenu') })),
    message_testeurs: ((mt: unknown) => {
      if (!mt || typeof mt !== 'object') return null
      const m = mt as Record<string, unknown>
      const texte = txt(m, 'text', 'texte')
      return texte === undefined ? null : { version: txt(m, 'version'), texte, envoye: (m.sent ?? m.envoye) === true }
    })(t.tester_message ?? t.message_testeurs),
  }
}

// App feedback : un retour par paragraphe, hors titre et phrase d'introduction du modèle
const listerFeedback = async ($: any, chemin: string): Promise<string[]> => {
  let texte = ''
  try { texte = await $.fs.read(chemin) } catch { return [] }
  return texte
    .split(/\r?\n\s*\r?\n/)
    .map(b => b.trim())
    .filter(b => b !== '' && !b.startsWith('#') && !/^(Écris ici|Write here|Retours en attente de tri|Feedback waiting)\b/.test(b))
}

const lireProjet = async ($: any, dossier: string): Promise<Snapshot> => {
  const eq = joindre(dossier, '.equipe')
  const nom = dossier.split(/[\\/]/).filter(Boolean).pop() ?? dossier
  const vide: Snapshot = {
    projet: nom, lu: Date.now(), incrementEnCours: '', us: [], epics: [], usParVersion: {}, usTableauParVersion: {}, tableau: null, feedbackChemin: '', feedbackEnAttente: [],
    questions: [], checklist: [], journal: [], abouti: '', versions: [], tags: [], erreur: null,
  }
  if (!(await $.fs.exists(eq))) return { ...vide, erreur: (await textes($)).pasDeDossier(dossier) }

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

  // Current version (former name: Current increment), English or French labels
  const inc = backlog.match(/(?:Current version|Current increment|Version en cours|Incrément en cours)\s*:\s*\*\*([^*]+)\*\*/i)
  const incrementEnCours = inc ? (inc[1] ?? '').trim() : sansMarkdown(champ(backlog, 'Current version|Current increment|Version en cours|Incrément en cours')).slice(0, 120)

  // Epics
  const epics: EpicResume[] = []
  for (const bloc of backlog.split(/\n(?=## EPIC-)/).slice(1)) {
    const tete = bloc.match(/^## (EPIC-\d+)\s*-\s*(.+)$/m)
    if (!tete) continue
    epics.push({
      id: (tete[1] ?? ''),
      titre: sansMarkdown((tete[2] ?? '')),
      increment: sansMarkdown(champ(bloc, 'Increment|Incrément')),
      statut: sansMarkdown(champ(bloc, 'Status|Statut')),
      us: (champ(bloc, 'Stories|US').match(/US-\d+/g) ?? []),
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
      statut: sansMarkdown(champ(texte, 'Status|Statut')),
      priorite: sansMarkdown(champ(texte, 'Priority|Priorité')),
      epic: (champ(texte, 'Epic').match(/EPIC-\d+/) ?? [''])[0],
      modifie: f.mtimeMs,
    })
  }

  // Open questions for the sponsor (sections "## Open" or "## Ouvertes")
  const ouvertes = section(questions, /^#{2,3}\s+(Open|Ouvertes)\b/i)
  const listeQuestions: string[] = []
  // a sub-part (### ...) whose title or intro says "answered" or "no open question" is closed
  for (const partie of ouvertes.split(/\n(?=#{3,} )/)) {
    const intro = partie.split(/\n(?=\d+\.\s)/)[0] ?? ''
    if (/répondu|aucune question ouverte|déplacée?s? dans « Répondues »|answered|no open question|moved to "?Answered/i.test(intro)) continue
    for (const bloc of partie.split(/\n(?=\d+\.\s)/).slice(/^\d+\.\s/.test(partie.trim()) ? 0 : 1)) {
      const b = bloc.trim()
      if (!/^\d+\.\s*/.test(b)) continue
      if (/^\d+\.\s*(Retirée|Abandonnée|Annulée|Withdrawn|Dropped|Cancell?ed)/i.test(b)) continue
      if (/\*\*Réponse|Réponse d['’]|répondue? le \d{4}|\*\*Answer|Answer from|answered on \d{4}/i.test(b)) continue
      listeQuestions.push(sansMarkdown(b.split('\n')[0] ?? '').slice(0, 220))
    }
  }

  // Stories of each version: those of its epics, plus those cited in a backlog section
  // whose title starts with the version name ("## V4.1 - ...")
  const nomDe = (t: string) => (t.trim().split(/[\s(]+/)[0] ?? '').toLowerCase()
  const usParVersion: Record<string, string[]> = {}
  const usTableauParVersion: Record<string, string[]> = {}  // only the rows of the section's story table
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
    // if the section has a table of stories, only its rows count: the prose also mentions
    // stories that were abandoned or moved elsewhere; an abandoned story never counts
    // in a table, only the "US"/"Story" column counts: other columns ("Waits for"...) cite other stories
    const idsTableau: string[] = []
    const lignesB = bloc.split(/\r?\n/)
    const separateur = (l: string) => /^\s*\|[\s:|-]+\|?\s*$/.test(l) && l.includes('-')
    const cellules = (l: string) => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim())
    const seulId = (c: string) => c.match(/^\**\s*(US-\d+[a-z]?)\s*\**$/)?.[1]
    let colonne: number | null = null
    lignesB.forEach((l, i) => {
      if (!/^\s*\|/.test(l)) { colonne = null; return }
      if (separateur(lignesB[i + 1] ?? '')) {
        const k = cellules(l).findIndex(c => /^(us|story|stories|user story)$/i.test(c))
        colonne = k >= 0 ? k : null
        return
      }
      if (separateur(l)) return
      const cs = cellules(l)
      const id = colonne !== null && colonne < cs.length ? seulId(cs[colonne] ?? '') : cs.map(seulId).find(x => x)
      if (id && !idsTableau.includes(id)) idsTableau.push(id)
    })
    const source = idsTableau.length > 0 ? idsTableau : (bloc.match(/US-\d+[a-z]?/g) ?? [])
    for (const id of source) {
      const u = us.find(x => x.id === id)
      if (u && /^(abandonn|abandoned|dropped|discarded|écart|ecart)/i.test(u.statut.trim())) continue
      ajouter(v, id)
      if (idsTableau.length > 0) { const t = (usTableauParVersion[v] ??= []); if (!t.includes(id)) t.push(id) }
    }
  }

  // Unticked manual checklist: only what belongs to the sponsor, for the current increment:
  // - outside the "Done" / "Fait" parts;
  // - not the items given to DevOps or QA ("not the sponsor", "(DevOps", "(QA", French equivalents);
  // - tied to the current increment: one of its stories is cited, or a part whose title names the version.
  const nomCourt = nomDe(incrementEnCours)
  const usCourantes = new Set<string>(usParVersion[nomCourt] ?? [])
  const listeChecklist: string[] = []
  let partie = ''
  for (const l of checklist.split(/\r?\n/)) {
    if (/^#{2,3} /.test(l)) { partie = l; continue }
    if (!/^\s*- \[ \]/.test(l)) continue
    if (/^#{2,3} (Fait|Done)\b/i.test(partie)) continue
    const texte = sansMarkdown(l.replace(/^\s*- \[ \]\s*/, ''))
    if (/pas le sponsor|not the sponsor|\((recette ou DevOps|QA or DevOps|DevOps|recette|QA)\b/i.test(texte)) continue
    const ids = texte.match(/US-\d+/g) ?? []
    const titreVersion = nomCourt !== '' && new RegExp(`(^|[^a-z0-9.])${nomCourt.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z0-9.]|$)`, 'i').test(partie)
    const courant = ids.some(id => usCourantes.has(id)) || titreVersion || /^v\d/i.test(texte) && texte.toLowerCase().startsWith(nomCourt + '-')
    if (!courant) continue
    const plusTard = /quand (elle|il|ils|elles) (est|sont) livrée?s?|une fois .{0,40}livrée?s?|quand .{0,30} sera livrée?|once .{0,40}(shipped|delivered)|when .{0,30} (is|are) (shipped|delivered)|after .{0,40}(shipped|delivered)/i.test(texte)
    listeChecklist.push(`${plusTard ? '⏳ ' : ''}${texte.slice(0, 200)}`)
  }

  // Journal: the 5 most recent entries
  const entrees = journal
    .split(/\r?\n/)
    .map(l => l.replace(/^-\s*/, ''))
    .filter(l => /^\d{4}-\d{2}-\d{2}/.test(l))
  const derniers = entrees
    .map((l, i) => ({ l, i }))
    .sort((a, b) => (a.l.slice(0, 10) === b.l.slice(0, 10) ? b.i - a.i : b.l.slice(0, 10).localeCompare(a.l.slice(0, 10))))
    .slice(0, 5)
    .map(x => sansMarkdown(x.l).slice(0, 240))

  // Legacy "definition of finished" (« abouti ») from projects before v13
  const abouti = section(vision, /abouti/i)
    .split(/\r?\n/)
    .map(l => sansMarkdown(l.replace(/^\s*[-*]\s*/, '')))
    .filter(l => l !== '' && !/^\|/.test(l))
    .join(' · ')
    .slice(0, 900)

  // Roadmap: the table of the Roadmap section of vision.md
  const versions: Version[] = []
  for (const ligne of section(vision, /^#{1,3} Roadmap/i).split(/\r?\n/)) {
    if (!/^\|/.test(ligne) || /^\|\s*-/.test(ligne) || /^\|\s*(Increment|Incrément)\s*\|/i.test(ligne)) continue
    const cellules = ligne.split('|').slice(1, -1).map(c => sansMarkdown(c))
    if (cellules.length < 2) continue
    versions.push({
      nom: cellules[0] ?? '',
      ligne: (cellules[1] ?? '').slice(0, 260),
      statut: (cellules[cellules.length - 1] ?? '').slice(0, 120),
    })
  }

  // Shipped versions: git tags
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
    ...vide, incrementEnCours, us, epics,
    questions: listeQuestions, checklist: listeChecklist, journal: derniers, abouti, versions, tags, usParVersion, usTableauParVersion, tableau, feedbackChemin: joindre(eq, 'app-feedback.md'), feedbackEnAttente: await listerFeedback($, joindre(eq, 'app-feedback.md')),
  }
}

// ---------- finding the thread's project ----------

const projetDans = async ($: any, texte: string): Promise<string | null> => {
  // An absolute path to a project (agent briefs always give one)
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

// Find the project in the thread's history (local read, no model call)
const devinerProjet = async ($: any): Promise<string | null> => {
  const messages = await $.session.messages({ last: 400 }).catch(() => [])
  if (!Array.isArray(messages)) return null
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i] as { text?: string; toolUses?: unknown[] }
    const textes = [m.text ?? '', ...(m.toolUses ?? []).map(t => { try { return JSON.stringify(t) } catch { return '' } })]
    for (const t of textes) {
      // in JSON, backslashes are doubled: bring them back to one
      const brut = t.replace(/\\\\/g, '\\')
      const trouve = await projetDans($, brut)
      if (trouve && (await $.fs.exists(joindre(trouve, '.equipe')))) return trouve
    }
  }
  return null
}

// The /equipe projects of the projects folder, for picking one by hand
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
  await synchroniserAgents($)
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

// Tracked agents that no longer run: read back from the session's agent list
// (internal status values stay in French: they are state, never displayed as such)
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
      // un agent qui tourne vraiment reste ; un agent « en attente » depuis plus de 2 h
      // (coupure de quota, session relancée) n'est plus au travail
      if (st === 'running') return a
      if ((st === 'pending' || st === 'waiting') && Date.now() - a.debut < 2 * 3_600_000) return a
      if (st === undefined && Date.now() - a.debut < 10 * 60_000) return a
      const statut = st === 'failed' ? 'échoué' : st === 'killed' ? 'arrêté' : 'terminé'
      return { ...a, statut, fin: Date.now() }
    }),
  )
}

// ---------- drawing ----------

const depuis = (ms: number, jour = 'd') => {
  const s = Math.max(0, Math.round((Date.now() - ms) / 1000))
  if (s < 60) return `${s} s`
  const m = Math.round(s / 60)
  if (m < 60) return `${m} min`
  const h = Math.round(m / 60)
  if (h < 48) return `${h} h`
  return `${Math.round(h / 24)} ${jour}`
}

// The short name of a version: its first word ("V4.1", "MVP")
const court = (t: string) => (t.trim().split(/[\s(]+/)[0] ?? '').toLowerCase()

export const register: Register = on => {
  let minuterie: { cancel: () => void } | null = null

  on('session.start', async ($, e, next) => {
    const T = await textes($)
    await $.command.register({ name: 'roadmap', description: T.cmdDesc })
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
    const T = await textes($)
    const ouvert = (await $.ui.panes()).some(p => p.id === PANE)
    if (ouvert) {
      await $.ui.close({ id: PANE })
      return { text: T.ferme }
    }
    await rafraichir($)
    await $.ui.open({ id: PANE, title: T.titre })
    const dossier = await lireProjetCourant($)
    return { text: dossier ? T.ouvert : T.ouvertSans }
  })


  // The thread's project: the /equipe command typed by the sponsor
  on('prompt.submit', async ($, e, next) => {
    if (/^\s*\/equipe/i.test(e.text)) {
      const dossier = await projetDans($, e.text)
      if (dossier) {
        await definirProjet($, dossier)
        void $.ui.open({ id: PANE, title: (await textes($)).titre })
      }
    }
    return next(e)
  })

  // The agents launched by the project lead: at launch...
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

  // ... and when their work ends (the agent's end of turn)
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

  // A button above the input box to open or close the panel
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const dossier = await lireProjetCourant($)
    if (!dossier || (e.props as { hasSurvey?: boolean }).hasSurvey) return next(e)
    const T = await textes($)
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
              await $.ui.open({ id: PANE, title: T.titre })
            }
            $.ui.invalidate('ui.render')
          }}
        >
          {ouvertP ? `▣ ${T.masquer} · ${nom}` : `▣ ${T.panneau} · ${nom}`}
        </Button>
      </Box>
    )
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text, Button, Progress } = $.ui.resolve(e)
    const T = await textes($)
    const ago = (ms: number) => depuis(ms, T.jours)
    const s = await lireSnapshot($)
    const onglet = await lireVue($)
    const liste = await lireAgents($)
    const large = (e.props as { bodyColumns?: number }).bodyColumns ?? 60

    const onglets = (
      <Box flexDirection="row" gap={1}>
        <Button key="tab-encours" variant={onglet === 'encours' ? 'primary' : 'secondary'} onPress={() => $.state.set(R_VUE, 'encours')}>{T.ongletEnCours}</Button>
        <Button key="tab-roadmap" variant={onglet === 'roadmap' ? 'primary' : 'secondary'} onPress={() => $.state.set(R_VUE, 'roadmap')}>{T.ongletRoadmap}</Button>
        <Button key="rafraichir" plain onPress={() => rafraichir($)}>↻</Button>
      </Box>
    )

    if (!s) {
      const candidats: string[] = (await $.state.get(R_CANDIDATS)).value ?? []
      return (
        <Box flexDirection="column" gap={1}>
          {onglets}
          <Text dimColor>{T.aucunProjet}</Text>
          {candidats.length === 0 && <Text dimColor>{T.aucunCandidat}</Text>}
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

    // ----- layout bricks, in the spirit of the context panel -----
    const ouvert: string | null = (await $.state.get(R_DEPLIE)).value ?? null
    const basculer = (cle: string) => $.state.set(R_DEPLIE, ouvert === cle ? null : cle)
    const fleche = (cle: string) => (ouvert === cle ? '▾' : '›')
    const coupe = (t: string, n: number) => (t.length > n ? t.slice(0, n - 1) + '…' : t)
    const place = Math.max(18, large - 14)
    const filet = <Box height={1} />
    const titreSection = (t: string) => <Text size="footnote" weight="medium" dimColor>{t}</Text>
    // a row: label on the left (clickable if cle), value on the right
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
        <Text size="footnote" dimColor>{T.luIlYa(ago(s.lu))}</Text>
      </Box>
    )

    if (onglet === 'roadmap' && s.tableau?.versions && s.tableau.versions.length > 0) {
      const tv = s.tableau.versions
      const iconeV = (st?: string) => (st === 'livree' ? '✓' : st === 'en_cours' ? '●' : '○')
      const iconeF = (x: { etat?: string; us?: string[] }) => { const et = etatFonctionnalite(x, s.us); return et === 'livree' || et === 'faite' ? '✓' : et === 'en_dev' ? '⚙' : '○' }
      const deplieF: string | null = (await $.state.get(R_DEPLIE_F)).value ?? null
      const blocVersion = (v: (typeof tv)[number], ouverte: boolean) => {
        const f = v.fonctionnalites ?? []
        const faites = f.filter(x => fonctionnaliteFaite(x, s.us)).length
        return (
          <Box flexDirection="column" gap={0}>
            {ligne(`tv:${v.nom}`, `${iconeV(v.statut)}  ${v.nom}${v.titre ? ` - ${v.titre}` : ''}`, f.length > 0 ? `${faites}/${f.length}` : '', `tv:${v.nom}`)}
            {ouverte && (
              <Box flexDirection="column" paddingLeft={3} gap={0}>
                {v.objectif && <Text size="footnote" dimColor>{v.objectif}</Text>}
                {v.signe && <Text size="footnote" dimColor>{`${T.signe}: ${v.signe}`}</Text>}
                {f.map(x => {
                  const cle = `${v.nom}::${x.titre}`
                  const ids = x.us ?? []
                  if (ids.length === 0) return <Text size="footnote">{iconeF(x)}  {x.titre}</Text>
                  const lesUs = ids.map(id => s.us.find(u => u.id === id) ?? { id, titre: '', statut: '' })
                  const faitesUs = lesUs.filter(u => /^(done|terminée|terminee|recette ok|qa passed)\b/i.test(u.statut.trim())).length
                  const ouverteF = deplieF === cle
                  return (
                    <Box flexDirection="column" gap={0}>
                      <Button key={`f:${cle}`} plain onPress={() => $.state.set(R_DEPLIE_F, ouverteF ? null : cle)}>
                        <Text size="footnote">{iconeF(x)}  {x.titre}</Text> <Text size="footnote" dimColor>{faitesUs}/{ids.length} US {ouverteF ? '▾' : '›'}</Text>
                      </Button>
                      {ouverteF && (
                        <Box flexDirection="column" paddingLeft={4} gap={0}>
                          {lesUs.map(u => {
                            const st = u.statut.trim()
                            const ic = /^(done|terminée|terminee|recette ok|qa passed)\b/i.test(st) ? '✓' : /^(en dev|in dev|à recetter|ready for qa|recette ko|qa failed)/i.test(st) ? '⚙' : '○'
                            return <Text size="footnote" dimColor>{ic}  {u.id}{u.titre ? ` · ${u.titre}` : ''}</Text>
                          })}
                        </Box>
                      )}
                    </Box>
                  )
                })}
                {(() => {
                  // stories of the version (backlog) filed under no feature: the board is behind
                  const rangees = new Set(f.flatMap(x => x.us ?? []))
                  const orphelines = ((s.usTableauParVersion ?? {})[court(v.nom)] ?? []).filter(id => !rangees.has(id))
                  if (v.statut === 'livree' || orphelines.length === 0) return null
                  return <Text size="footnote" color="warning">⚠  {T.nonRangees(orphelines.length)}{orphelines.join(', ')}</Text>
                })()}
                {(v.taches ?? []).length > 0 && (
                  <Box flexDirection="column" gap={0}>
                    <Text size="footnote" weight="medium">{T.taches}  {(v.taches ?? []).filter(x => x.etat === 'faite').length}/{(v.taches ?? []).length}</Text>
                    {(v.taches ?? []).map(x => <Text size="footnote" dimColor>{iconeT(x)}  {x.pour === 'sponsor' ? T.toi : ''}{x.titre}</Text>)}
                  </Box>
                )}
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
              {titreSection(T.versionEnCours)}
              {enCoursV.map(v => blocVersion(v, ouvert !== `tv:${v.nom}`))}
            </Box>
          )}
          {aVenirV.length > 0 && (
            <Box flexDirection="column" gap={1}>
              {titreSection(T.ensuite)}
              {aVenirV.map(v => blocVersion(v, ouvert === `tv:${v.nom}`))}
            </Box>
          )}
          {livreesV.length > 0 && (
            <Box flexDirection="column" gap={1}>
              {titreSection(T.dejaLivre)}
              {livreesV.map(v => blocVersion(v, ouvert === `tv:${v.nom}`))}
            </Box>
          )}
          <Text size="footnote" dimColor>{T.legende}{s.tableau.maj ? `  ·  ${T.majLe(s.tableau.maj)}` : ''}</Text>
        </Box>
      )
    }

    if (onglet === 'roadmap') {
      const iCourant = s.versions.findIndex(v => s.incrementEnCours !== '' && court(v.nom) === court(s.incrementEnCours))
      const infos = s.versions.map((v, i) => {
        const eps = s.epics.filter(ep => court(ep.increment) === court(v.nom))
        const idsV = (s.usParVersion ?? {})[court(v.nom)] ?? []
        const usV = s.us.filter(u => idsV.includes(u.id) || eps.some(ep => ep.id === u.epic || ep.us.includes(u.id)))
        const finies = usV.filter(u => TERMINEE.test(u.statut)).length
        const etat = iCourant >= 0
          ? (i < iCourant ? 'livree' : i === iCourant ? 'encours' : 'avenir')
          : (/livr|shipped|delivered/i.test(v.statut) ? 'livree' : /en cours|in progress/i.test(v.statut) ? 'encours' : 'avenir')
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
              {titreSection(T.versionEnCours)}
              {ligne('cour', coupe(courant.v.nom, place + 4), '', `v:${courant.v.nom}`)}
              {courant.usV.length > 0 && <Progress label={T.usTerminees(courant.finies, courant.usV.length)} value={courant.finies} max={courant.usV.length} />}
              {ouvert === `v:${courant.v.nom}` && detail([courant.v.ligne, ...courant.eps.map(ep => `${ep.id} · ${ep.titre}`)])}
            </Box>
          )}
          {courant && filet}
          {aVenir.length > 0 && (
            <Box flexDirection="column" gap={1}>
              {titreSection(T.aVenir)}
              {aVenir.map(x => rangee(x, '○'))}
            </Box>
          )}
          {aVenir.length > 0 && filet}
          {livrees.length > 0 && (
            <Box flexDirection="column" gap={1}>
              {titreSection(T.livrees)}
              {livrees.map(x => rangee(x, '✓'))}
            </Box>
          )}
          {livrees.length > 0 && filet}
          {s.tags.length > 0 && <Text size="footnote" dimColor>{T.tags}{s.tags.join('  ·  ')}</Text>}
          {s.versions.length === 0 && <Text dimColor>{T.pasDeRoadmap}</Text>}
        </Box>
      )
    }

    // ----- "In progress" tab -----
    const incrEpics = s.epics.filter(ep => s.incrementEnCours !== '' && court(s.incrementEnCours) === court(ep.increment))
    const idsIncr = (s.usParVersion ?? {})[court(s.incrementEnCours)] ?? []
    const usIncr = s.us.filter(u => idsIncr.includes(u.id) || incrEpics.some(ep => ep.id === u.epic || ep.us.includes(u.id)))
    const FAIT = /^(done|terminée|terminee|recette ok|qa passed)\b/i
    const finies = usIncr.filter(u => FAIT.test(u.statut.trim())).length
    const actifs = liste.filter(a => a.statut === 'en cours')
    const recents = liste.filter(a => a.statut !== 'en cours').slice(-5).reverse()
    const vEnCours = s.tableau?.versions?.find(x => x.statut === 'en_cours')
    // the sponsor's tasks stay shown until done, even once their version is shipped
    const tachesToi = (s.tableau?.versions ?? []).filter(v => v.statut === 'en_cours' || v.statut === 'livree').flatMap(v => v.taches ?? []).filter(x => x.pour === 'sponsor' && x.etat !== 'faite')
    const tachesEquipe = (vEnCours?.taches ?? []).filter(x => x.pour !== 'sponsor')
    const envois = vEnCours?.envois ?? []
    const dernierEnvoi = envois[envois.length - 1]
    const lots = STATUTS
      .map(({ cle, re }) => ({ cle, st: T.statuts[cle], lot: s.us.filter(u => re.test(u.statut)) }))
      .filter(x => x.lot.length > 0)
    const questionsT = s.tableau?.questions ?? []
    const testsT = s.tableau?.tests ?? []
    const maintenant = (x: { quand?: string }) => (x.quand ?? 'maintenant') === 'maintenant'

    return (
      <Box flexDirection="column" gap={1}>
        {onglets}
        {entete}
        {filet}

        <Box flexDirection="column" gap={1}>
          {titreSection(T.incrementEnCours)}
          <Text weight="semibold">{(() => { const v = s.tableau?.versions?.find(x => x.statut === 'en_cours'); return v ? `${v.nom}${v.titre ? ` - ${v.titre}` : ''}` : (s.incrementEnCours !== '' ? s.incrementEnCours : T.inconnu) })()}</Text>
          {/* même unité que la Roadmap : les fonctionnalités de la version, lues dans tableau.json */}
          {(() => { const v = s.tableau?.versions?.find(x => x.statut === 'en_cours'); const fct = v?.fonctionnalites ?? []; const faitesF = fct.filter(x => fonctionnaliteFaite(x, s.us)).length; return fct.length > 0
            ? <Progress label={T.fonctionnalites(faitesF, fct.length)} value={faitesF} max={fct.length} />
            : (usIncr.length > 0 ? <Progress label={T.usRestantes(usIncr.length - finies, usIncr.length)} value={finies} max={usIncr.length} /> : null) })()}
          {usIncr.length > 0 && ligne('usv', T.usDeLaVersion, T.usRestantesCourt(usIncr.length - finies, usIncr.length))}
          {tachesEquipe.length > 0 && ligne('te', T.tachesEquipe, `${tachesEquipe.filter(x => x.etat === 'faite').length}/${tachesEquipe.length}`, '§te')}
          {ouvert === '§te' && detail(tachesEquipe.map(x => `${iconeT(x)}  ${x.titre}`))}
          {vEnCours?.objectif && ligne('obj', T.objectif, vEnCours.objectif)}
          {vEnCours?.signe && ligne('signe', T.signe, vEnCours.signe)}
          {envois.length > 0 && ligne('envois', T.envois, T.envoisVal(envois.length, dernierEnvoi?.paquet, dernierEnvoi?.date))}
        </Box>
        {filet}

        <Box flexDirection="column" gap={1}>
          {titreSection(T.equipe)}
          {ligne('ag', T.agents, String(actifs.length), recents.length > 0 ? '§agents' : undefined)}
          {actifs.length > 0 && detail(actifs.map(a => `${a.type}${a.us ? ` · ${a.us}` : ''} · ${T.depuis(ago(a.debut))}`))}
          {ouvert === '§agents' && detail(recents.map(a => `${a.statut === 'terminé' ? '✓' : '✗'} ${a.type}${a.us ? ` · ${a.us}` : ''} · ${T.ilYa(ago(a.fin ?? a.debut))}`))}
        </Box>
        {filet}

        <Box flexDirection="column" gap={1}>
          {titreSection(T.usEnMouvement)}
          {lots.length === 0 && <Text dimColor>{T.aucune}</Text>}
          {lots.map(({ cle, st, lot }) => (
            <Box flexDirection="column" gap={0}>
              {ligne(`us:${cle}`, st, String(lot.length), `§us:${cle}`, cle === 'ko' || cle === 'bloquee' ? 'warning' : undefined)}
              {ouvert === `§us:${cle}` && detail(lot.map(u => `${u.id} · ${coupe(u.titre, place)} · ${ago(u.modifie)}`))}
            </Box>
          ))}
        </Box>
        {filet}

        <Box flexDirection="column" gap={1}>
          {titreSection(T.pourToi)}
          {s.tableau ? (
            <Box flexDirection="column" gap={1}>
              {ligne('q', T.questionsAttente, String(questionsT.length), questionsT.length > 0 ? '§q' : undefined)}
              {ouvert === '§q' && (
                <Box flexDirection="column" paddingLeft={3} gap={1}>
                  {questionsT.map(q => (
                    <Box flexDirection="column">
                      <Text size="footnote">{q.num !== undefined ? `${q.num}. ` : ''}{q.texte}</Text>
                      {q.defaut && <Text size="footnote" dimColor>{T.sansReponse}{q.defaut}</Text>}
                    </Box>
                  ))}
                </Box>
              )}
              {ligne('tt', T.tachesToi, String(tachesToi.length), tachesToi.length > 0 ? '§tt' : undefined, tachesToi.length > 0 ? 'warning' : undefined)}
              {ouvert === '§tt' && (
                <Box flexDirection="column" paddingLeft={3} gap={1}>
                  {tachesToi.map(x => (
                    <Box flexDirection="column">
                      <Text size="footnote" weight="medium">☐  {x.titre}</Text>
                      {x.comment && <Text size="footnote" dimColor>{x.comment}</Text>}
                    </Box>
                  ))}
                </Box>
              )}
              {ligne('t', T.tests, `${testsT.filter(maintenant).length}${testsT.some(x => !maintenant(x)) ? `  ${T.plusTard(testsT.filter(x => !maintenant(x)).length)}` : ''}`, testsT.length > 0 ? '§t' : undefined)}
              {ouvert === '§t' && (
                <Box flexDirection="column" paddingLeft={3} gap={1}>
                  {testsT.map(x => (
                    <Box flexDirection="column">
                      <Text size="footnote" weight="medium">{maintenant(x) ? '☐' : '⏳'}  {x.titre}</Text>
                      {x.comment && <Text size="footnote" dimColor>{x.comment}</Text>}
                      {!maintenant(x) && <Text size="footnote" dimColor>{T.quand}{x.quand}</Text>}
                    </Box>
                  ))}
                </Box>
              )}
            </Box>
          ) : (
            <Box flexDirection="column" gap={1}>
              {ligne('q', T.questionsOuvertes, String(s.questions.length), s.questions.length > 0 ? '§q' : undefined)}
              {ouvert === '§q' && detail(s.questions)}
              {ligne('t', T.tests, String(s.checklist.length), s.checklist.length > 0 ? '§t' : undefined)}
              {ouvert === '§t' && detail(s.checklist.slice(0, 12))}
              <Text size="footnote" dimColor>{T.devine}</Text>
            </Box>
          )}
          {ligne('fbw', T.fbEnAttente, String(s.feedbackEnAttente.length), s.feedbackEnAttente.length > 0 ? '§fbw' : undefined)}
          {ouvert === '§fbw' && (
            <Box flexDirection="column" paddingLeft={3} gap={1}>
              {s.feedbackEnAttente.map(x => <Text size="footnote">{x}</Text>)}
            </Box>
          )}
          {ligne('fbt', T.fbTraites, String((s.tableau?.feedback ?? []).length), (s.tableau?.feedback ?? []).length > 0 ? '§fbt' : undefined)}
          {ouvert === '§fbt' && (
            <Box flexDirection="column" paddingLeft={3} gap={0}>
              {(s.tableau?.feedback ?? []).map(x => <Text size="footnote">{x.texte}{x.devenu ? `  →  ${x.devenu}` : '  →  ?'}</Text>)}
            </Box>
          )}
          {s.tableau?.message_testeurs && ligne('mt', T.mtTitre, `${s.tableau.message_testeurs.version ?? ''} ${s.tableau.message_testeurs.envoye ? T.mtEnvoye : T.mtAEnvoyer}`.trim(), '§mt', s.tableau.message_testeurs.envoye ? undefined : 'warning')}
          {ouvert === '§mt' && s.tableau?.message_testeurs && (
            <Box flexDirection="column" paddingLeft={3} gap={1}>
              <Text size="footnote">{s.tableau.message_testeurs.texte}</Text>
              <Button key="mt-copier" variant="secondary" onPress={(press: any) => $.ui.copy({ text: s.tableau?.message_testeurs?.texte ?? '', surface: press.surface })}>{T.copier}</Button>
            </Box>
          )}
          {ligne('j', T.journal, String(s.journal.length), s.journal.length > 0 ? '§j' : undefined)}
          {ouvert === '§j' && detail(s.journal)}
        </Box>
      </Box>
    )
  })
}
