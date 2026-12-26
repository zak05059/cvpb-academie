// ============================================================
//  CVPB ACADÉMIE — Application de gestion des formations
//  Rôles : Président, Vice-président, Secrétaires généraux, Responsable Formation,
//  Responsable Suivi & Accompagnement, Formateurs, Responsable des encaissements,
//  Responsable de la caisse, Étudiants (apprenants).
// ============================================================
import CONFIG from './config.js';

const DEMO = !CONFIG.firebase || !CONFIG.firebase.apiKey || CONFIG.firebase.apiKey === 'A_REMPLACER';
const $ = s => document.querySelector(s);
const S = { user: null, role: null, page: 'home', D: {}, fb: null };

// ------------------------------------------------------------
// 1. UTILITAIRES
// ------------------------------------------------------------
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const TODAY = () => ymd(new Date());
const curMonth = () => TODAY().slice(0, 7);
const toD = s => new Date(s + 'T00:00:00');
const fDate = s => s ? toD(s).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : '—';
const fShort = s => s ? toD(s).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—';
const fMois = m => m ? new Date(m + '-01T00:00:00').toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }) : '—';
const fDT = iso => iso ? new Date(iso).toLocaleString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
const money = n => (Math.round(+n || 0)).toLocaleString('fr-FR').replace(/ | /g, ' ') + ' FCFA';
const initials = n => (n || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const sum = (arr, f) => arr.reduce((a, x) => a + (+f(x) || 0), 0);
const lower = s => (s || '').trim().toLowerCase();
const nextMonth = m => { const [y, mo] = m.split('-').map(Number); return mo === 12 ? `${y + 1}-01` : `${y}-${pad(mo + 1)}`; };
function monthsBetween(a, b) { const out = []; if (!a || !b || a > b) return out; let m = a; while (m <= b && out.length < 36) { out.push(m); m = nextMonth(m); } return out; }

const I = (p, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${extra}>${p}</svg>`;
const IC = {
  home: I('<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2h-4v-7H9v7H5a2 2 0 0 1-2-2z"/>'),
  cal: I('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'),
  book: I('<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>'),
  users: I('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>'),
  check: I('<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>'),
  star: I('<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>'),
  chart: I('<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>'),
  alert: I('<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01"/>'),
  money: I('<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>'),
  safe: I('<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M12 9V7M15 12h2"/>'),
  mega: I('<path d="m3 11 18-5v12L3 13v-2zM11.6 16.8a3 3 0 1 1-5.8-1.6"/>'),
  bell: I('<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>'),
  shield: I('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>'),
  gear: I('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
  plus: I('<path d="M12 5v14M5 12h14"/>'),
  edit: I('<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>'),
  trash: I('<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/>'),
  eye: I('<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>'),
  down: I('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>'),
  print: I('<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>'),
  send: I('<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>'),
  x: I('<path d="M18 6 6 18M6 6l12 12"/>'),
  clock: I('<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'),
  lock: I('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>'),
  info: I('<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>'),
  ok: I('<path d="M22 11.1V12a10 10 0 1 1-5.9-9.1"/><path d="M22 4 12 14l-3-3"/>'),
  more: I('<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>'),
  user: I('<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>'),
  gavel: I('<path d="m14 13-7.5 7.5a2.1 2.1 0 0 1-3-3L11 10M16 16l6-6M8 8l6-6M9 7l8 8M21 11l-8-8"/>')
};

// ------------------------------------------------------------
// 2. RÔLES, DROITS ET MENUS
// ------------------------------------------------------------
const ROLES = {
  president: 'Président',
  vp: 'Vice-président',
  sg: 'Secrétaire général',
  resp_formation: 'Responsable Formation',
  resp_suivi: 'Responsable Suivi & Accompagnement',
  formateur: 'Formateur',
  encaissement: 'Responsable des encaissements',
  caisse: 'Responsable de la caisse',
  communication: 'Commission Communication',
  etudiant: 'Apprenant'
};
const FIN_ROLES = ['president', 'vp', 'encaissement', 'caisse'];
const PEDAGO = ['president', 'resp_formation', 'resp_suivi'];

// pages visibles par rôle
const NAV = {
  president: ['home', 'calendrier', 'validations', '|Pédagogie', 'formations', 'apprenants', 'seances', 'exercices', 'quiz', 'cours', 'bulletins', 'aides', 'assiduite', 'sanctions', '|Finances', 'paiements', '|Communication', 'informations', 'annonces', 'notifications', '|Administration', 'equipe', 'utilisateurs', 'parametres', 'donnees', 'profil'],
  vp: ['home', 'calendrier', 'validations', '|Pédagogie', 'formations', 'apprenants', 'seances', 'exercices', 'quiz', 'cours', 'bulletins', 'aides', 'assiduite', 'sanctions', '|Finances', 'paiements', '|Communication', 'informations', 'annonces', 'notifications', '|Administration', 'equipe', 'utilisateurs', 'parametres', 'profil'],
  sg: ['home', 'calendrier', '|Membres & activités', 'apprenants', 'bulletins', 'formations', 'equipe', 'aides', 'assiduite', 'sanctions', '|Communication', 'informations', 'annonces', 'notifications', 'profil'],
  resp_formation: ['home', 'calendrier', '|Pédagogie', 'formations', 'equipe', 'apprenants', 'seances', 'exercices', 'quiz', 'cours', 'bulletins', 'aides', 'assiduite', 'sanctions', '|Communication', 'informations', 'annonces', 'notifications', 'profil'],
  resp_suivi: ['home', 'calendrier', '|Pédagogie', 'formations', 'equipe', 'apprenants', 'seances', 'exercices', 'quiz', 'cours', 'bulletins', 'aides', 'assiduite', 'sanctions', '|Communication', 'informations', 'annonces', 'notifications', 'profil'],
  formateur: ['home', 'calendrier', '|Mes formations', 'equipe', 'seances', 'exercices', 'quiz', 'cours', 'aides', 'assiduite', '|Communication', 'informations', 'notifications', 'profil'],
  encaissement: ['home', 'calendrier', '|Finances', 'paiements', 'apprenants', '|Communication', 'informations', 'notifications', 'profil'],
  caisse: ['home', 'calendrier', '|Finances', 'paiements', 'apprenants', '|Communication', 'informations', 'notifications', 'profil'],
  communication: ['home', 'calendrier', '|Communication', 'informations', 'notifications', 'profil'],
  etudiant: ['home', 'mesformations', 'messeances', 'aide', 'mesquiz', 'mesnotes', 'bulletin', 'mespaiements', 'mesbillets', 'informations', 'discipline', 'calendrier', 'notifications', 'profil']
};
// pages modifiables par rôle (le reste est en lecture seule)
const EDIT = {
  president: ['calendrier', 'formations', 'apprenants', 'seances', 'exercices', 'quiz', 'cours', 'sanctions', 'paiements', 'annonces', 'parametres'],
  vp: [],
  sg: ['calendrier', 'apprenants', 'annonces'],
  resp_formation: ['calendrier', 'formations', 'apprenants', 'seances', 'exercices', 'quiz', 'cours', 'sanctions', 'annonces'],
  resp_suivi: ['calendrier', 'formations', 'apprenants', 'seances', 'exercices', 'quiz', 'cours', 'sanctions', 'annonces'],
  formateur: ['seances', 'exercices', 'quiz', 'cours'],
  communication: [],
  encaissement: ['paiements'],
  caisse: [],
  etudiant: []
};
const PAGE_META = {
  home: ['Tableau de bord', IC.home], calendrier: ['Calendrier', IC.cal], formations: ['Formations', IC.book],
  apprenants: ['Apprenants', IC.users], seances: ['Séances & appel', IC.check], exercices: ['Exercices & notes', IC.star],
  assiduite: ['Assiduité', IC.chart], sanctions: ['Discipline & sanctions', IC.gavel], paiements: ['Situation financière', IC.money],
  annonces: ['Annonces', IC.mega], notifications: ['Notifications', IC.bell],
  utilisateurs: ['Utilisateurs & accès', IC.shield], equipe: ['Équipe du pôle', IC.users], parametres: ['Paramètres', IC.gear],
  quiz: ['Quiz & évaluations', IC.check], mesquiz: ['Mes évaluations', IC.check], informations: ['Informations', IC.mega], validations: ['Validation des séances', IC.ok],
  mesformations: ['Mes formations', IC.book], messeances: ['Mes séances', IC.cal], cours: ['Certificats', IC.star], aide: ['Compréhension & aide', IC.info], aides: ['Demandes d\'aide', IC.info], donnees: ['Éditeur de données', IC.shield], mesnotes: ['Mes notes', IC.star], bulletin: ['Mon bulletin', IC.star], bulletins: ['Bulletins', IC.star], mespaiements: ['Mes paiements', IC.money], mesbillets: ['Mes billets', IC.star], discipline: ['Discipline', IC.gavel], profil: ['Mon profil', IC.user]
};
const SHORT = { equipe: 'Équipe', messeances: 'Séances', cours: 'Certificats', profil: 'Profil', aide: 'Aide', aides: 'Aide', donnees: 'Données', mesquiz: 'Quiz', quiz: 'Quiz', informations: 'Infos', validations: 'Valider', home: 'Accueil', mesformations: 'Formations', mespaiements: 'Paiements', mesbillets: 'Billets', mesnotes: 'Notes', bulletin: 'Bulletin', bulletins: 'Bulletins', notifications: 'Alertes', seances: 'Appel', exercices: 'Notes', paiements: 'Finances', sanctions: 'Discipline' };
// Droits particuliers : Informations = commission COMMUNICATION de CVPB Manager + Président ;
// Validation des séances = valideurs désignés dans Paramètres (séances Académie) + Président (tout).
const peutInfo = () => S.role === 'president' || !!S.user?.comm;
const peutValider = type => S.role === 'president' || (type === 'academie' && (S.D.settings?.valideurs || []).includes(S.user?.email)) || (type === 'tutorat' && (S.D.settings?.valideursTutorat || []).includes(S.user?.email));
const can = page => page === 'informations' ? peutInfo() : page === 'validations' ? (peutValider('academie') || peutValider('tutorat')) : (EDIT[S.role] || []).includes(page);
const seesFinance = () => FIN_ROLES.includes(S.role);
const isStudent = () => S.role === 'etudiant';

// Niveaux de l'UVCI (offre relevée sur uvci.online le 29/11/2026) : seuls ceux où la CVPB a des étudiants sont proposés
const NIVEAUX_UVCI = ['Licence 1', 'Licence 2', 'Licence 3', 'Licence professionnelle', 'Master 1', 'Master 2', 'Master professionnel', 'Doctorat'];
const NIVEAUX = ['Licence 1', 'Licence 2', 'Licence 3'];
const niveauxPresents = D => { const p = new Set((D?.etudiants || []).map(e => e.niveau)); const L = NIVEAUX_UVCI.filter(n => p.has(n)); return L.length ? [...new Set([...NIVEAUX, ...L])].sort((a, b) => NIVEAUX_UVCI.indexOf(a) - NIVEAUX_UVCI.indexOf(b)) : NIVEAUX; };
const NIVEAUX_FORMATION = ['Tous niveaux', 'Licence 1', 'Licence 2', 'Licence 3', 'Licence 2 et 3'];
// Un étudiant de tel niveau peut-il suivre une formation de tel niveau ?
const niveauOk = (fNiv, eNiv) => !fNiv || /Tous/.test(fNiv) || (fNiv.includes('2 et 3') ? ['Licence 2', 'Licence 3'].includes(eNiv) : fNiv === eNiv);
const nivCourt = n => String(n || '').replace('Licence ', 'L').replace(' et ', '-');
const DOMAINES = ['Intelligence artificielle & outils numériques', 'Bureautique & productivité', 'Programmation & développement web', 'Design graphique & communication visuelle', 'UI/UX Design & Figma', 'Audiovisuel & montage vidéo', 'Réseaux informatiques & cybersécurité', 'Développement personnel & compétences pro'];
const PRES_LABEL = { P: 'Présent', R: 'Retard', A: 'Absent', J: 'Absence justifiée' };
const PRES_BADGE = { P: 'b-v', R: 'b-o', A: 'b-r', J: 'b-b' };
const SANCTIONS = ['Avertissement', 'Blâme', 'Suspension temporaire', 'Exclusion de la formation'];
const MODES = ['Espèces', 'Orange Money', 'MTN MoMo', 'Moov Money', 'Wave'];
const NOTIF_CAT = { info: ['Information', IC.mega, 'v1'], quiz: ['Évaluation', IC.check, 'v5'], activite: ['Activité', IC.cal, 'v1'], paiement: ['Paiement', IC.money, 'v2'], sanction: ['Discipline', IC.gavel, 'v4'], note: ['Note', IC.star, 'v5'], assiduite: ['Assiduité', IC.check, 'v3'], aide: ['Aide', IC.info, 'v5'], annonce: ['Annonce', IC.mega, 'v1'], cours: ['Cours en ligne', IC.book, 'v2'] };
const DEFAULT_SETTINGS = { annee: '2026-2027', teeshirt: 5000, mensualite: 5000, moisDebut: '2026-11', moisFin: '2027-06', seuilAssiduite: 75, noteMin: 10, poidsTheorie: 20, poidsPratique: 30, poidsProjet: 50, certifAssiduite: null };

// ------------------------------------------------------------
// 3. ACCÈS AUX DONNÉES (Démo locale ou Firebase)
// ------------------------------------------------------------
// Comptes du personnel : ceux de CVPB Manager (collection users, rôle principal + rolesSup).
// Correspondance rôle CVPB Manager -> rôle dans l'Académie. Les autres rôles (tuteur, délégué…) n'ont pas accès.
const ROLE_MAP = { president: 'president', vicepresident: 'vp', secretaire: 'sg', formation: 'resp_formation', accompagnement: 'resp_suivi', pedagogie: 'formateur', encaissement: 'encaissement', caisse: 'caisse', tresorerie: 'caisse' };
const ROLE_PRIO = ['president', 'resp_formation', 'resp_suivi', 'sg', 'vp', 'encaissement', 'caisse', 'formateur'];
const estComm = u => !!u && u.actif !== false && [...(u.commissions || []), ...(u.commissionsResp || [])].includes('COMMUNICATION');
// Une personne peut cumuler plusieurs fonctions (rôle principal + rolesSup) : elle a un espace par rôle
// et choisit celui qu'elle affiche (menu « Mes espaces »). Les règles Firebase acceptent déjà tous ses rôles.
function acaRoles(u) {
  if (!u || u.actif === false) return [];
  const rs = [u.role, ...(u.rolesSup || [])].map(r => ROLE_MAP[r]).filter(Boolean);
  const L = ROLE_PRIO.filter(r => rs.includes(r));
  if (estComm(u) && !L.length) L.push('communication');
  return L;
}
const acaRole = u => acaRoles(u)[0] || null;
// v33 · Équipe du pôle académique : les fonctions viennent de CVPB Manager (champ fonctions du compte). Les intitulés sont ceux du Manager.
// Elles servent à AFFICHER l'équipe et le titre des personnes ; les DROITS restent ceux du rôle Manager (les règles Firebase n'ont pas changé).
const FONC_ACA = {
  POLE: { t: "Responsable du pôle académique et de la CVPB Académie", g: 'pole' },
  SPEC_COORD: { t: 'Responsable Organisation et Coordination pédagogique', g: 'coord' },
  SPEC_PROG: { t: 'Responsable de la formation Programmation et Développement', g: 'spec' },
  SPEC_RES: { t: 'Responsable de la formation Réseaux, Sécurité et Infrastructure', g: 'spec' },
  SPEC_COM: { t: 'Responsable de la formation Communication et Marketing', g: 'spec' },
  RESP_SUIVI: { t: 'Responsable Suivi et Accompagnement', g: 'suivi' },
  FORMATEUR: { t: "Formateur de l'Académie", g: 'form' }
};
const fonctAca = u => (u?.fonctions || []).map(f => f.code === 'RESP_COM' ? (f.com === 'FORMATION' ? FONC_ACA.POLE : null) : FONC_ACA[f.code]).filter(Boolean);
const titreAca = u => fonctAca(u)[0]?.t || null;
const GROUPES_POLE = [['pole', 'Responsable du pôle'], ['coord', 'Organisation et coordination pédagogique'], ['spec', 'Responsables de formation par spécialité'], ['suivi', 'Suivi et accompagnement'], ['form', 'Formateurs']];
const ESPK = 'cvpba-espace';
const espaceChoisi = L => { try { const e = localStorage.getItem(ESPK); return L.includes(e) ? e : L[0]; } catch { return L[0]; } };
const UNIK = 'cvpba-unis';
const changerEspace = r => { try { localStorage.setItem(ESPK, r); localStorage.setItem(UNIK, r === '__tout' ? '1' : '0'); if (r === '__tout') localStorage.removeItem(ESPK); } catch { } location.hash = '#/home'; location.reload(); };
// v25 · Espace unifié : une personne qui cumule plusieurs fonctions (ex. Resp. Formation + Formateur, Encaissements + Formateur)
// voit tous ses écrans dans un seul menu. Chaque page s'ouvre avec la fonction qui y donne accès (de préférence celle qui peut modifier).
// L'espace « Étudiant » reste séparé : c'est un autre profil, avec ses propres données.
const staffRolesMoi = () => (S.user?.roles || []).filter(r => r !== 'etudiant');
const unifieA = () => { try { return !S.apercu && staffRolesMoi().length > 1 && S.roleBase !== 'etudiant' && localStorage.getItem(UNIK) !== '0'; } catch { return false; } };
function navUnifiee(L) {
  const top = [], sec = new Map(), vu = new Set();
  L.forEach(r => { let cur = null; (NAV[r] || []).forEach(x => { if (x.startsWith('|')) { cur = x; if (!sec.has(cur)) sec.set(cur, []); return; } if (vu.has(x)) return; vu.add(x); (cur ? sec.get(cur) : top).push(x); }); });
  const pr = top.filter(x => x !== 'profil'), out = [...pr];
  sec.forEach((items, k) => { if (items.length) out.push(k, ...items); });
  return out;
}
const porteurA = p => { const L = ROLE_PRIO.filter(r => staffRolesMoi().includes(r)); return L.find(r => (NAV[r] || []).includes(p) && (EDIT[r] || []).includes(p)) || L.find(r => (NAV[r] || []).includes(p)) || L[0]; };
const navMoi = () => unifieA() ? (S.navUni ||= navUnifiee(ROLE_PRIO.filter(r => staffRolesMoi().includes(r)))) : (NAV[S.role] || []);
// Dans Firebase, les collections de l'Académie sont préfixées « aca_ » pour ne jamais toucher
// celles de CVPB Manager. « etudiants » et « encaissements » sont LUES dans CVPB Manager (lecture seule).
const EXTERNES = ['etudiants', 'encaissements', 'users', 'billets', 'billetterie'];
// Collections de CVPB Manager lues par l'Académie sous un autre nom (lecture seule)
const PHYS_MAP = { mgr_seances: 'seances', mgr_formations: 'formations', mgr_programme: 'programme', mgr_pt_tut: 'pointages_tutorat', mgr_pt_com: 'pointages_communaute', mgr_notes: 'notes_eleves', mgr_tshirts: 'tshirts', aides: 'demandes_aide' };
const TYPES_PROG = ['academie', 'tutorat', 'communaute'];
const QUIZ_ROLES = ['president', 'vp', 'resp_formation', 'resp_suivi', 'formateur'];
const PHYS = c => PHYS_MAP[c] || (EXTERNES.includes(c) ? c : 'aca_' + c);
const CODES_PRES = ['P', 'R', 'J', 'A'];
const COLS = ['settings', 'users', 'formations', 'apprenants', 'seances', 'presences', 'exercices', 'notes', 'paiements', 'caisse', 'sanctions', 'activites', 'notifications', 'annonces'];

/* ---- Aperçu « voir comme » (Président seulement) : lecture seule, état gardé pour l'onglet en cours ---- */
const APK = 'cvpba-apercu';
const apercuLire = () => { try { return JSON.parse(sessionStorage.getItem(APK) || 'null'); } catch { return null; } };
const garde = () => { if (S.apercu) { const e = new Error('Aperçu en lecture seule : aucune modification n’est enregistrée.'); e.apercu = true; throw e; } };
window.addEventListener('unhandledrejection', ev => { if (ev.reason?.apercu) { ev.preventDefault(); try { toast(ev.reason.message); } catch { } } });

const DemoDB = {
  KEY: 'cvpba_demo_v13',
  data: null,
  load() { try { this.data = JSON.parse(localStorage.getItem(this.KEY)); } catch { this.data = null; } if (!this.data) { this.data = seedDemo(); this.save(); } },
  save() { try { localStorage.setItem(this.KEY, JSON.stringify(this.data)); } catch { } },
  reset() { localStorage.removeItem(this.KEY); this.load(); },
  async list(col, f = {}) { const arr = this.data[col] || []; return arr.filter(x => Object.entries(f).every(([k, v]) => x[k] === v)).map(x => ({ ...x })); },
  async get(col, id) { const x = (this.data[col] || []).find(x => x.id === id); return x ? { ...x } : null; },
  async listIn(col, path, values) { return (this.data[col] || []).filter(x => values.includes(path.reduce((o, k) => o?.[k], x))).map(x => ({ ...x })); },
  async set(col, id, obj) { garde(); const arr = this.data[col] = this.data[col] || []; const i = arr.findIndex(x => x.id === id); const v = { ...(i >= 0 ? arr[i] : {}), ...obj, id }; if (i >= 0) arr[i] = v; else arr.push(v); this.save(); return id; },
  async add(col, obj) { const id = uid(); await this.set(col, id, obj); return id; },
  async update(col, id, patch) { return this.set(col, id, patch); },
  async remove(col, id) { garde(); this.data[col] = (this.data[col] || []).filter(x => x.id !== id); this.save(); }
};

// Firestore refuse les tableaux dans des tableaux (choix multiples, textes à trous) :
// à l'écriture, un tableau imbriqué devient {__a:[…]} ; à la lecture, il redevient un tableau.
const plain = v => v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype;
const encA = v => Array.isArray(v) ? v.map(x => Array.isArray(x) ? { __a: encA(x) } : encA(x)) : plain(v) ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, encA(x)])) : v;
const decA = v => Array.isArray(v) ? v.map(decA) : plain(v) ? (Object.keys(v).length === 1 && Array.isArray(v.__a) ? decA(v.__a) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, decA(x)]))) : v;
const FireDB = {
  async list(col, f = {}) {
    const { collection, query, where, getDocs } = S.fb.fs;
    const cs = Object.entries(f).map(([k, v]) => where(k, '==', v));
    const snap = await getDocs(query(collection(S.fb.db, PHYS(col)), ...cs));
    return snap.docs.map(d => ({ ...decA(d.data()), id: d.id }));
  },
  // Requête « champ imbriqué parmi des valeurs » : ex. presences.<matricule> parmi P/R/J/A (seules les séances où l'étudiant est pointé)
  async listIn(col, path, values) { const { collection, query, where, getDocs, FieldPath } = S.fb.fs; const snap = await getDocs(query(collection(S.fb.db, PHYS(col)), where(new FieldPath(...path), 'in', values))); return snap.docs.map(d => ({ ...decA(d.data()), id: d.id })); },
  async get(col, id) { const { doc, getDoc } = S.fb.fs; const s = await getDoc(doc(S.fb.db, PHYS(col), id)); return s.exists() ? { ...decA(s.data()), id: s.id } : null; },
  async set(col, id, obj) { garde(); const { doc, setDoc } = S.fb.fs; const o = encA({ ...obj }); delete o.id; await setDoc(doc(S.fb.db, PHYS(col), id), o, { merge: true }); return id; },
  async add(col, obj) { garde(); const { collection, addDoc } = S.fb.fs; const o = encA({ ...obj }); delete o.id; const r = await addDoc(collection(S.fb.db, PHYS(col)), o); return r.id; },
  async update(col, id, patch) { garde(); const { doc, updateDoc } = S.fb.fs; const o = encA({ ...patch }); delete o.id; await updateDoc(doc(S.fb.db, PHYS(col), id), o); return id; },
  async remove(col, id) { garde(); const { doc, deleteDoc } = S.fb.fs; await deleteDoc(doc(S.fb.db, PHYS(col), id)); }
};
const DB = DEMO ? DemoDB : FireDB;

// Chargement des données selon le rôle (un étudiant ne charge QUE ses propres données)
function splitNom(full) { const w = String(full || '').trim().split(/\s+/).filter(Boolean); return { nom: (w[0] || '').toUpperCase(), prenoms: w.slice(1).join(' ') }; }
// Fusionne le dossier Académie (aca_apprenants/{email}) avec la fiche CVPB Manager (etudiants/{matricule})
function mergeApp(x, e) {
  const n = splitNom(e?.nom);
  return { ...x, nom: n.nom || '(hors liste)', prenoms: n.prenoms, niveau: e?.niveau || '', specialite: e?.specialite || '', typeFormation: e?.typeFormation || '', statutCVPB: e ? (e.statut || '—') : 'Absent de CVPB Manager', surListe: !!e && e.statut === 'Actif', statut: x.statut || 'Actif' };
}
const VALIDE = e => !/annul/i.test(e.statut || '');

// Chargement des données selon le rôle (un étudiant ne charge QUE ses propres données)
async function loadData(force = false) {
  if (S.D.__ok && !force) return S.D;
  const me = S.user.email, r = S.role, D = {};
  const safe = async (p) => { try { return await p; } catch (e) { console.warn(e); return []; } };
  const st = await safe(DB.get('settings', 'general'));
  D.settings = { ...DEFAULT_SETTINGS, ...(st && !Array.isArray(st) ? st : {}) };
  // v30 · toutes les requêtes indépendantes partent EN MÊME TEMPS (avant : une vingtaine à la suite, chacune attendant la précédente)
  const T = [], put = (k, p) => T.push(Promise.resolve(p).then(v => { D[k] = v; }));
  const profP = safe(DB.list('profils')), n1P = safe(DB.list('notifications', { dest: me })), n2P = safe(DB.list('notifications', { dest: 'all' }));
  for (const c of ['formations', 'seances', 'exercices', 'activites', 'infos', 'validations']) put(c, safe(DB.list(c)));
  if (r === 'etudiant') {
    const lk = await DB.get('apprenants', me).catch(() => null);
    const etP = lk ? DB.get('etudiants', lk.matricule).catch(() => null) : Promise.resolve(null);
    T.push(etP.then(et => { D.etudiants = et ? [et] : []; D.apprenants = lk ? [mergeApp(lk, et)] : []; }));
    for (const c of ['presences', 'notes', 'sanctions']) put(c, safe(DB.list(c, { email: me })));
    put('encaissements', lk ? safe(DB.list('encaissements', { matricule: lk.matricule })).then(x => x.filter(VALIDE)) : []);
    // Pointages faits dans CVPB Manager : uniquement les séances / tutorats / activités où CET étudiant est pointé, et SES relevés de notes
    put('mgrSeances', lk ? safe(DB.listIn('mgr_seances', ['presences', lk.matricule], CODES_PRES)) : []);
    put('mgrPtTut', lk ? safe(DB.listIn('mgr_pt_tut', ['presences', lk.matricule], CODES_PRES)) : []);
    put('mgrPtCom', lk ? safe(DB.listIn('mgr_pt_com', ['presences', lk.matricule], CODES_PRES)) : []);
    put('mgrNotes', lk ? safe(DB.list('mgr_notes', { matricule: lk.matricule })) : []);
    // Taille de T-shirt choisie (lue par CVPB Manager pour la commande)
    put('tshirt', lk ? DB.get('mgr_tshirts', lk.matricule).catch(() => null) : null);
    put('comprehension', safe(DB.list('comprehension', { email: me })));
    put('aides', safe(DB.list('aides', { email: me })));
    put('rang', DB.get('rangs', me).catch(() => null));
    put('mgrFormations', safe(DB.list('mgr_formations')));
    put('mgrProgramme', lk ? safe(DB.listIn('mgr_programme', ['type'], TYPES_PROG)) : []);
    // Évaluations en ligne : quiz publiés, corrigés publiés, et SES réponses
    put('quiz', safe(DB.list('quiz', { publie: true })));
    put('cles', safe(DB.list('quiz_cles', { corrigePublie: true })));
    put('reponses', safe(DB.list('reponses', { email: me })));
    // v27 · liens Meet de SES formations (collection à part, lisible seulement par les inscrits) et ses certificats
    put('liens', Promise.all((lk?.formations || []).map(fid => safe(DB.list('seances_liens', { formationId: fid })))).then(x => x.flat()));
    put('certificats', safe(DB.list('certificats', { email: me })));
    // v33 · Billets de sortie (CVPB Manager) : uniquement CEUX de cet étudiant, sinon la règle refuse la requête
    put('billets', lk ? safe(DB.list('billets', { matricule: lk.matricule })) : []);
    put('billetterie', DB.get('billetterie', 'beach-party-3').catch(() => null));
    D.users = []; D.annonces = [];
  } else {
    for (const c of ['users', 'presences', 'notes', 'sanctions', 'annonces']) put(c, safe(DB.list(c)));
    const etP = safe(DB.list('etudiants')), acaP = safe(DB.list('apprenants'));
    T.push(Promise.all([etP, acaP]).then(([et, aca]) => { D.etudiants = et; D.apprenants = aca.map(x => mergeApp(x, et.find(e => e.id === x.matricule))); }));
    put('encaissements', seesFinance() ? safe(DB.list('encaissements')).then(x => x.filter(VALIDE)) : []);
    const lisentPointages = ['president', 'vp', 'sg', 'resp_formation', 'resp_suivi', 'formateur'].includes(r);
    for (const [k, c] of [['mgrSeances', 'mgr_seances'], ['mgrPtTut', 'mgr_pt_tut'], ['mgrPtCom', 'mgr_pt_com'], ['mgrNotes', 'mgr_notes']]) put(k, lisentPointages ? safe(DB.list(c)) : []);
    put('comprehension', AIDE_STAFF.includes(r) ? safe(DB.list('comprehension')) : []);
    put('aides', AIDE_STAFF.includes(r) ? safe(DB.list('aides')) : []);
    put('rangs', (NAV[r] || []).includes('bulletins') ? safe(DB.list('rangs')) : []);
    put('mgrFormations', safe(DB.list('mgr_formations')));
    put('mgrProgramme', safe(DB.listIn('mgr_programme', ['type'], TYPES_PROG)));
    const gereCert = (NAV[r] || []).includes('cours');
    put('liens', (NAV[r] || []).includes('seances') ? safe(DB.list('seances_liens')) : []);
    put('certificats', gereCert ? safe(DB.list('certificats')) : []);
    const lisentQuiz = QUIZ_ROLES.includes(r);
    put('quiz', lisentQuiz ? safe(DB.list('quiz')) : []);
    put('cles', lisentQuiz ? safe(DB.list('quiz_cles')) : []);
    put('reponses', lisentQuiz ? safe(DB.list('reponses')) : []);
  }
  await Promise.all(T);
  const n1 = await n1P;
  const n2 = await n2P;
  // Les paiements sont saisis dans CVPB Manager : chaque encaissement devient une notification pour l'étudiant
  fusionPointages(D);
  fusionPointagesHorsAcademie(D);
  const n8 = fusionNotesMgr(D, r === 'etudiant' ? me : null);
  const n5 = fusionProgramme(D, r === 'etudiant' ? me : null);
  const n6 = fusionQuiz(D, r === 'etudiant' ? me : null);
  const n7 = (D.infos || []).filter(i => r !== 'etudiant' || infoPourMoi(D, i)).map(i => ({ id: 'inf_' + i.id, local: true, dest: me, cat: 'info', titre: (i.epingle ? '📌 ' : '') + i.titre, message: String(i.contenu || '').slice(0, 160), date: i.date || '' }));
  const n4 = r === 'etudiant' ? D.presences.filter(p => p.source === 'mgr' && (p.statut === 'A' || p.statut === 'R')).map(p => ({ id: 'pt_' + p.seanceId, local: true, dest: me, cat: 'assiduite', titre: p.statut === 'A' ? 'Absence enregistrée' : 'Retard enregistré', message: `${fName(D, p.formationId)} — séance du ${fDate(p.date)} (pointage CVPB Manager).`, date: p.date + 'T18:00:00' })) : [];
  const ts = r === 'etudiant' && D.tshirt;
  const n9 = ts && ['Commandé', 'Remis'].includes(ts.statut) ? [{ id: 'ts_' + ts.statut, local: true, dest: me, cat: 'paiement', titre: ts.statut === 'Remis' ? 'T-shirt remis 👕' : 'T-shirt commandé 👕', message: ts.statut === 'Remis' ? `Votre T-shirt (taille ${ts.taille}) vous a été remis.` : `Votre T-shirt (taille ${ts.taille}) est commandé. Vous serez informé(e) de la remise.`, date: (ts.statut === 'Remis' ? ts.remisLe : ts.commandeLe) || '' }] : [];
  const n3 = r === 'etudiant' ? D.encaissements.map(e => ({ id: 'enc_' + e.id, local: true, dest: me, cat: 'paiement', titre: 'Paiement enregistré ✅', message: `${money(e.montant)} — ${e.nature || 'Paiement'}${e.mois ? ' (' + e.mois + ')' : ''} · ${e.mode || ''}${e.num ? ' · ' + e.num : ''}.`, date: (e.date || TODAY()) + 'T12:00:00' })) : [];
  let n10 = [];
  if (r === 'etudiant') { try { const x = echeancier(D, finance(D, me)), al = echAlerte(x); if (al) n10 = [{ id: 'ech_' + x.cible.code + '_' + x.cible.etat, local: true, dest: me, cat: 'paiement', titre: al.titre, message: al.msg, date: (x.cible.etat === 'rappel' ? plusJ(x.cible.date, -ECH_DELAI) : x.cible.etat === 'delai' ? x.cible.date : x.cible.limite) + 'T08:00:00' }]; } catch (e) { console.warn('ech', e); } }
  D.notifications = [...n1, ...n2, ...n3, ...n4, ...n5, ...n6, ...n7, ...n8, ...n9, ...n10, ...notifsAide(D, me, r)].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  try { S.profils = Object.fromEntries((await profP).map(x => [lower(x.id), x.avatar])); } catch { S.profils = S.profils || {}; }
  { const moi = lower(me), loc = avLocal(moi); if (loc && S.profils[moi] !== loc && !S.apercu) DB.set('profils', moi, { avatar: loc, majLe: new Date().toISOString() }).then(() => { S.profils[moi] = loc; try { localStorage.removeItem('cvpba_av_' + moi); } catch { } }).catch(() => { }); }
  D.__ok = true;
  S.D = D;
  majAvatars();
  return D;
}
// Intègre les séances pointées dans CVPB Manager à l'assiduité de l'Académie.
// Une formation Académie liée à un code CVPB Manager (champ codeCVPB) reçoit ces séances ;
// sinon la formation CVPB Manager apparaît telle quelle (lecture seule).
function fusionPointages(D) {
  const byMat = {}; D.apprenants.forEach(a => byMat[a.matricule] = a);
  const lien = {}; D.formations.forEach(f => { if (f.codeCVPB) lien[f.codeCVPB] = f.id; });
  (D.mgrSeances || []).filter(s => s.validation?.statut !== 'Retournée' && s.date).forEach(s => {
    const code = s.formation || '—'; let fid = lien[code];
    if (!fid) {
      fid = 'mgr_' + code;
      if (!D.formations.some(f => f.id === fid)) { const mf = (D.mgrFormations || []).find(f => (f.code || f.id) === code) || {}; D.formations.push({ id: fid, titre: mf.intitule || code, domaine: 'CVPB Manager', niveau: mf.niveau || 'Tous niveaux', formateurs: mf.formateurs || [], formateurNom: '', statut: 'En cours', source: 'mgr', codeCVPB: code }); }
    }
    const sid = 'mgr_' + s.id;
    D.seances.push({ id: sid, formationId: fid, date: s.date, theme: 'Séance pointée dans CVPB Manager', statut: 'Tenue', source: 'mgr', aValider: s.validation?.statut !== 'Validée' });
    Object.entries(s.presences || {}).forEach(([mat, c]) => {
      const a = byMat[mat]; if (!a || !CODES_PRES.includes(c)) return;
      D.presences.push({ id: sid + '_' + mat, seanceId: sid, formationId: fid, email: a.id, statut: c, date: s.date, source: 'mgr' });
      if (!(a.formations || []).includes(fid)) a.formations = [...(a.formations || []), fid];
    });
  });
}
// Séances PROGRAMMÉES dans CVPB Manager (collection programme) :
// - type « academie » : validées par le(s) valideur(s) désigné(s) dans Paramètres (ou le Président) ;
// - type « communaute » : validées par le Président.
// Tant qu'une séance n'est pas validée, les apprenants ne la voient pas et ne sont pas notifiés.
// Apprenants concernés (Académie) : inscrits à la formation liée au code ; sinon tous ceux du niveau de la formation.
// Tutorat et activités de la communauté (CVPB Manager) : cartes séparées, mais COMPTÉS dans le taux d'assiduité global
const codeSpec = x => (String(x || '').match(/\(([A-Z]{2,5}-[A-Z]{2,5})\)/) || String(x || '').match(/^([A-Z]{2,5}-[A-Z]{2,5})/) || [])[1] || '';
const specsProg = p => (p.specialites || []).length ? p.specialites : [p.specialite].filter(Boolean);
function formationHors(D, kind) {
  const id = 'x_' + kind;
  if (!D.formations.some(f => f.id === id)) D.formations.push({ id, titre: kind === 'tutorat' ? 'Tutorat (séances d\'explication)' : 'Activités de la communauté', domaine: 'CVPB Manager', niveau: 'Tous niveaux', formateurNom: '', statut: 'En cours', source: 'mgr', horsAcademie: true });
  return id;
}
function fusionPointagesHorsAcademie(D) {
  const byMat = {}; D.apprenants.forEach(a => byMat[a.matricule] = a);
  [['tutorat', D.mgrPtTut], ['communaute', D.mgrPtCom]].forEach(([kind, L]) => (L || []).filter(pt => pt.date).forEach(pt => {
    const fid = formationHors(D, kind), sid = 'pt_' + kind + '_' + pt.id;
    D.seances.push({ id: sid, formationId: fid, date: pt.date, theme: pt.titre || (kind === 'tutorat' ? 'Séance de tutorat' : 'Activité'), statut: 'Tenue', source: 'mgr' });
    Object.entries(pt.presences || {}).forEach(([mat, c]) => {
      const a = byMat[mat]; if (!a || !CODES_PRES.includes(c)) return;
      D.presences.push({ id: sid + '_' + mat, seanceId: sid, formationId: fid, email: a.id, statut: c, date: pt.date, source: 'mgr' });
      if (!(a.formations || []).includes(fid)) a.formations = [...(a.formations || []), fid];
    });
  }));
}
// Notes saisies par les formateurs dans CVPB Manager (devoirs, TP, séances pratiques…), publiées après validation
// par le Responsable Formation : chaque évaluation devient un exercice, chaque note compte dans la moyenne.
// ABS = absent non justifié (0/20) ; EXC = excusé (hors moyenne).
function formationMgr(D, code) {
  const lien = D.formations.find(f => f.codeCVPB === code && f.source !== 'mgr'); if (lien) return lien.id;
  const fid = 'mgr_' + code;
  if (!D.formations.some(f => f.id === fid)) { const mf = (D.mgrFormations || []).find(f => (f.code || f.id) === code) || {}; D.formations.push({ id: fid, titre: mf.intitule || code, domaine: 'CVPB Manager', niveau: mf.niveau || 'Tous niveaux', formateurs: mf.formateurs || [], formateurNom: '', statut: 'En cours', source: 'mgr', codeCVPB: code }); }
  return fid;
}
function fusionNotesMgr(D, moi) {
  const notifs = [], byMat = {}; D.apprenants.forEach(a => byMat[a.matricule] = a);
  (D.mgrNotes || []).filter(r => !r.retire && r.formation).forEach(r => {
    const a = byMat[r.matricule]; if (!a) return;
    const fid = formationMgr(D, r.formation);
    if (!(a.formations || []).includes(fid)) a.formations = [...(a.formations || []), fid];
    (r.evals || []).forEach(ev => {
      const eid = 'mgrev_' + r.formation + '_' + ev.id;
      if (!D.exercices.some(e => e.id === eid)) D.exercices.push({ id: eid, formationId: fid, titre: ev.libelle, type: ev.type || 'Évaluation', date: ev.date || (r.publieLe || '').slice(0, 10), bareme: 20, coef: +ev.coef || 1, source: 'mgr' });
      if (ev.note === 'EXC' || ev.note == null || ev.note === '') return;
      const abs = ev.note === 'ABS';
      D.notes.push({ id: 'mn_' + r.id + '_' + ev.id, exerciceId: eid, formationId: fid, email: a.id, note: abs ? 0 : +ev.note, commentaire: abs ? 'Absent (non justifié)' : 'Note validée · CVPB Manager', source: 'mgr' });
    });
    if (moi) notifs.push({ id: 'mnt_' + r.id + '_' + (r.publieLe || ''), local: true, dest: moi, cat: 'note', titre: 'Notes publiées 📝', message: `${r.intitule || r.formation} — ${(r.evals || []).length} évaluation(s)${r.moyenne != null ? ' · moyenne ' + String(r.moyenne).replace('.', ',') + '/20' : ''}.`, date: r.publieLe || '' });
  });
  return notifs;
}
const validationDe = (D, id) => (D.validations || []).find(v => v.id === id);
function fusionProgramme(D, moi) {
  const notifs = [], t = TODAY();
  const lien = {}; D.formations.forEach(f => { if (f.codeCVPB && f.source !== 'mgr') lien[f.codeCVPB] = f.id; });
  (D.mgrProgramme || []).filter(p => TYPES_PROG.includes(p.type) && p.date && p.statut !== 'Tenue').forEach(p => {
    const v = validationDe(D, p.id);
    if (!v || v.statut !== 'Validée') return;
    const annulee = p.statut === 'Annulée', heure = [p.hDebut, p.hFin].filter(Boolean).join(' – ');
    const modif = v.date && (v.date !== p.date || (v.hDebut || '') !== (p.hDebut || ''));
    const titreNotif = annulee ? 'Séance annulée' : modif ? 'Séance modifiée ou reportée' : p.type === 'communaute' ? 'Nouvelle activité de la communauté' : 'Nouvelle séance programmée';
    if (p.type === 'communaute') {
      D.activites.push({ id: 'prog_' + p.id, titre: (annulee ? '[Annulée] ' : '') + (p.titre || 'Activité de la communauté'), type: 'Communauté', date: p.date, heure, lieu: [p.mode, p.lieu].filter(Boolean).join(' · '), description: p.description || '', source: 'mgr' });
      if (moi && p.date >= t) notifs.push({ id: `pg_${p.id}_${p.date}_${p.hDebut || ''}_${p.statut || ''}`, local: true, dest: moi, cat: 'activite', titre: titreNotif, message: `${p.titre || 'Activité'} · ${fDate(p.date)}${heure ? ', ' + heure : ''}${p.lieu ? ' · ' + p.lieu : ''}${annulee && p.motif ? ' · Motif : ' + p.motif : ''}`, date: v.le || p.majLe || new Date().toISOString() });
      return;
    }
    if (p.type === 'tutorat') {
      const codes = specsProg(p).map(codeSpec).filter(Boolean);
      const concernes = actifsAca(D).filter(a => a.niveau === p.niveau && codes.includes(codeSpec(a.specialite)));
      if (!concernes.length) return;
      const fid = formationHors(D, 'tutorat'), groupes = `${codes.join(' + ')} ${p.niveau || ''}`.trim();
      D.seances.push({ id: 'prog_' + p.id, formationId: fid, date: p.date, heure, theme: `${p.titre || 'Tutorat'} (${groupes})`, lieu: [p.mode, p.lieu].filter(Boolean).join(' · '), lien: p.lien || '', statut: annulee ? 'Annulée' : 'Programmée', source: 'mgr' });
      concernes.forEach(a => { if (!(a.formations || []).includes(fid)) a.formations = [...(a.formations || []), fid]; });
      if (moi && concernes.some(a => a.id === moi) && p.date >= t) notifs.push({ id: `pg_${p.id}_${p.date}_${p.hDebut || ''}_${p.statut || ''}`, local: true, dest: moi, cat: 'activite', titre: annulee ? 'Séance de tutorat annulée' : modif ? 'Séance de tutorat modifiée ou reportée' : 'Nouvelle séance de tutorat', message: `${p.titre || 'Tutorat'} · ${groupes} · ${fDate(p.date)}${heure ? ', ' + heure : ''}${p.lieu ? ' · ' + p.lieu : ''}${(p.intervenantsNoms || []).length ? ' · avec ' + p.intervenantsNoms.join(', ') : ''}${annulee && p.motif ? ' · Motif : ' + p.motif : ''}${p.lien && !annulee ? ' · Lien : ' + p.lien : ''}`, date: v.le || p.majLe || new Date().toISOString() });
      return;
    }
    const code = p.formation || '—', mf = (D.mgrFormations || []).find(f => (f.code || f.id) === code) || {};
    let fid = lien[code];
    if (!fid) { fid = 'mgr_' + code; if (!D.formations.some(f => f.id === fid)) D.formations.push({ id: fid, titre: mf.intitule || code, domaine: 'CVPB Manager', niveau: mf.niveau || 'Tous niveaux', formateurs: mf.formateurs || [], formateurNom: '', statut: 'En cours', source: 'mgr', codeCVPB: code }); }
    const concernes = lien[code] ? enrolled(D, fid) : actifsAca(D).filter(a => niveauOk(mf.niveau, a.niveau));
    if (!concernes.length) return;
    D.seances.push({ id: 'prog_' + p.id, formationId: fid, date: p.date, heure, theme: p.titre || p.module || 'Séance programmée', lieu: [p.mode, p.lieu].filter(Boolean).join(' · '), lien: p.lien || '', statut: annulee ? 'Annulée' : 'Programmée', source: 'mgr' });
    concernes.forEach(a => { if (!(a.formations || []).includes(fid)) a.formations = [...(a.formations || []), fid]; });
    if (moi && concernes.some(a => a.id === moi) && p.date >= t) {
      notifs.push({ id: `pg_${p.id}_${p.date}_${p.hDebut || ''}_${p.statut || ''}`, local: true, dest: moi, cat: 'activite', titre: titreNotif,
        message: `${mf.intitule || code}${p.titre ? ' — « ' + p.titre + ' »' : ''} · ${fDate(p.date)}${heure ? ', ' + heure : ''}${p.lieu ? ' · ' + p.lieu : ''}${annulee && p.motif ? ' · Motif : ' + p.motif : ''}${p.lien && !annulee ? ' · Lien : ' + p.lien : ''}`,
        date: v.le || p.majLe || new Date().toISOString() });
    }
  });
  return notifs;
}
const refresh = async () => { S.D = {}; await loadData(true); updateBell(); };

// ------------------------------------------------------------
// 4. CALCULS (assiduité, moyennes, finances)
// ------------------------------------------------------------
const fName = (D, id) => (D.formations.find(f => f.id === id) || {}).titre || '—';
const aName = (D, email) => { const a = D.apprenants.find(a => a.id === email); return a ? `${a.nom} ${a.prenoms}` : email; };
const actifsAca = D => D.apprenants.filter(a => a.surListe && a.statut === 'Actif');
const enrolled = (D, fid) => D.apprenants.filter(a => a.surListe && (a.formations || []).includes(fid) && a.statut !== 'Abandon').sort((a, b) => (a.nom + a.prenoms).localeCompare(b.nom + b.prenoms));
const myFormations = D => S.role === 'formateur' ? D.formations.filter(f => lower(f.formateurEmail) === S.user.email || (f.formateurs || []).includes(S.user.email)) : D.formations;

// v27 · une séance compte dans l'assiduité quand elle est tenue ET que ses présences ont été validées (Président ou valideur désigné).
// Les séances d'avant la v27 (sans champ aValider) et celles de CVPB Manager comptent comme avant.
const seanceCompte = s => s.statut === 'Tenue' && (s.source === 'mgr' || s.aValider !== true);
function presStats(D, email, fid) {
  const app = D.apprenants.find(a => a.id === email); const fset = new Set(app?.formations || []);
  const sc = D.seances.filter(s => seanceCompte(s) && fset.has(s.formationId) && (!fid || s.formationId === fid));
  const map = {}; D.presences.filter(p => p.email === email).forEach(p => map[p.seanceId] = p.statut);
  const r = { total: sc.length, P: 0, R: 0, A: 0, J: 0, NR: 0 };
  sc.forEach(s => { const st = map[s.id]; if (st && r[st] !== undefined) r[st]++; else r.NR++; });
  const base = r.P + r.R + r.A; r.taux = base ? Math.round((r.P + r.R) / base * 100) : null;
  return r;
}
function moyenne(D, email, fid) {
  // Même calcul que le bulletin : Théorie / Pratique / Projet pondérés, puis moyenne des formations.
  return fid ? bulletinFormation(D, email, fid).moy : bulletinEleve(D, email).mg;
}
// Situation financière calculée à partir du registre d'encaissement de CVPB Manager (mêmes règles) :
// inscription = T-shirt d'abord, le reste va aux cotisations ; cotisations affectées au plus ancien mois non soldé.
/* v26 · Réduction « cas social » décidée par la Présidence dans CVPB Manager (champs red* de la fiche étudiant). */
function reductionDe(st, et) {
  const v = Math.max(0, Number(et.redValeur) || 0), t = et.redType, c = et.redCible || 'mensualites';
  if (!t || !v || ['mensualites', 'tout'].includes(et.exonere)) return { actif: false, mens: 0, tee: 0, M: +st.mensualite, T: +st.teeshirt };
  const calc = base => Math.min(base, t === 'pct' ? Math.round(base * Math.min(v, 100) / 100) : Math.round(v));
  const mens = ['mensualites', 'tout'].includes(c) ? calc(+st.mensualite) : 0, tee = ['tshirt', 'tout'].includes(c) ? calc(+st.teeshirt) : 0;
  return { actif: mens > 0 || tee > 0, type: t, valeur: v, cible: c, motif: et.redMotif || '', date: et.redLe || '', mens, tee, M: +st.mensualite - mens, T: +st.teeshirt - tee };
}
const dossierDe = (D, a) => (D.etudiants || []).find(x => x.id === a.matricule) || ((D.etudiants || []).length === 1 ? D.etudiants[0] : {});
function finance(D, email) {
  const a = D.apprenants.find(x => x.id === email) || {}, dossier = dossierDe(D, a), red = reductionDe(D.settings, dossier);
  const st = { ...D.settings, teeshirt: red.T, mensualite: red.M };
  const encs = D.encaissements.filter(e => e.matricule === a.matricule).sort((x, y) => (x.date || '').localeCompare(y.date || ''));
  let tee = 0, coti = 0, autres = 0;
  encs.forEach(e => {
    const m = +e.montant || 0, n = lower(e.nature);
    if (n.startsWith('inscription')) { const t = Math.min(m, Math.max(0, st.teeshirt - tee)); tee += t; coti += m - t; }
    else if (n.includes('t-shirt') || n.includes('tee-shirt')) tee += m;
    else if (n.includes('cotisation') || n.includes('mensualit')) coti += m;
    else autres += m;
  });
  const end = curMonth() < st.moisFin ? curMonth() : st.moisFin;
  let pool = coti;
  const parMois = monthsBetween(st.moisDebut, end).map((m, i) => { const paye = Math.min(+st.mensualite, pool); pool -= paye; return { mois: m, code: 'M' + (i + 1), du: +st.mensualite, paye, reste: st.mensualite - paye }; });
  const du = +st.teeshirt + parMois.length * st.mensualite;
  const paye = Math.min(tee, st.teeshirt) + sum(parMois, m => m.paye);
  return { red, dossier, T: red.T, M: red.M, tee, teeOk: tee >= st.teeshirt, parMois, du, paye, avance: pool, autres, reste: Math.max(0, du - paye), total: sum(encs, e => e.montant), encs: encs.slice().reverse() };
}

/* v19 · Échéancier personnel : chaque mensualité est due le jour anniversaire de l'inscription.
   Rappel 7 jours avant, 7 jours de délai après. Mêmes règles que CVPB Manager (qui décide d'une éventuelle fermeture). */
const ECH_DELAI = 7;
const plusJ = (s, n) => { const d = toD(s); d.setDate(d.getDate() + n); return ymd(d); };
function echeancier(D, fin) {
  const st = { ...D.settings, teeshirt: fin.T, mensualite: fin.M }, e = fin.dossier || (D.etudiants || [])[0] || {};
  const insc = fin.encs.filter(x => lower(x.nature).startsWith('inscription')).map(x => x.date).filter(Boolean).sort()[0];
  const ancre = e.dateInscription || insc || String(e.creeLe || '').slice(0, 10);
  if (!ancre || ['mensualites', 'tout'].includes(e.exonere)) return null;
  const jour = +ancre.slice(8, 10) || 1, today = TODAY();
  let pool = sum(fin.parMois, m => m.paye) + fin.avance;
  const liste = monthsBetween(st.moisDebut, st.moisFin).map((m, i) => {
    const [y, mo] = m.split('-').map(Number), dim = new Date(y, mo, 0).getDate();
    const date = `${m}-${String(Math.min(jour, dim)).padStart(2, '0')}`, limite = plusJ(date, ECH_DELAI), rappel = plusJ(date, -ECH_DELAI);
    const paye = Math.min(+st.mensualite, pool); pool -= paye; const reste = st.mensualite - paye;
    const etat = reste <= 0 ? 'paye' : today >= limite ? 'impaye' : today >= date ? 'delai' : today >= rappel ? 'rappel' : 'avenir';
    return { code: 'M' + (i + 1), mois: m, date, limite, paye, reste, etat };
  });
  const ouverts = liste.filter(x => x.reste > 0);
  const cible = ouverts.find(x => x.etat === 'impaye') || ouverts.find(x => x.etat === 'delai') || ouverts.find(x => x.etat === 'rappel') || null;
  const duJour = Math.max(0, st.teeshirt - fin.tee) + sum(liste.filter(x => x.date <= today), x => x.reste);
  return { ancre, jour, liste, cible, prochaine: ouverts[0] || null, duJour };
}
const ECH_ETAT = { paye: ['Payé', 'b-v'], avenir: ['À venir', 'b-g'], rappel: ['Dans moins de 7 jours', 'b-o'], delai: ['Échéance atteinte', 'b-o'], impaye: ['Délai dépassé', 'b-r'] };
function echAlerte(x) {
  const c = x?.cible; if (!c) return null;
  if (c.etat === 'rappel') return { niv: 'info', titre: `Mensualité de ${fMois(c.mois)} : échéance le ${fShort(c.date)}`, msg: `${money(c.reste)} à régler auprès de la Responsable des encaissements.` };
  if (c.etat === 'delai') return { niv: 'warn', titre: `Mensualité de ${fMois(c.mois)} arrivée à échéance`, msg: `Réglez ${money(c.reste)} au plus tard le ${fShort(c.limite)}. Passé ce délai, l'accès à votre espace CVPB Académie pourra être suspendu jusqu'au règlement.` };
  return { niv: 'bad', titre: `Délai de paiement dépassé (${fMois(c.mois)})`, msg: `Vous devez ${money(x.duJour)} à ce jour. Votre espace CVPB Académie peut être fermé jusqu'au règlement : rapprochez-vous vite de la Responsable des encaissements.` };
}
const tauxBadge = (t, seuil) => t == null ? '<span class="b b-g">—</span>' : `<span class="b ${t >= seuil ? 'b-v' : t >= seuil - 15 ? 'b-o' : 'b-r'}">${t} %</span>`;
const moyBadge = m => m == null ? '<span class="b b-g">—</span>' : `<span class="b ${m >= 12 ? 'b-v' : m >= 10 ? 'b-o' : 'b-r'}">${m.toFixed(2)}/20</span>`;
const prog = v => `<div class="prog"><i style="width:${Math.max(0, Math.min(100, v || 0))}%"></i></div>`;

// ------------------------------------------------------------
// 5. NOTIFICATIONS
// ------------------------------------------------------------
async function notify(dest, cat, titre, message) {
  try { await DB.add('notifications', { dest: lower(dest) === 'all' ? 'all' : lower(dest), cat, titre, message, date: new Date().toISOString(), lu: false, par: S.user.email }); } catch (e) { console.warn('notif', e); }
}
const readKey = () => 'cvpba_read_' + S.user.email;
const readAll = () => { try { return new Set(JSON.parse(localStorage.getItem(readKey()) || '[]')); } catch { return new Set(); } };
const isRead = n => n.dest === 'all' || n.local ? readAll().has(n.id) : !!n.lu;
function unreadCount() { return (S.D.notifications || []).filter(n => !isRead(n)).length; }
function updateBell() {
  const c = unreadCount(), d = $('#bellDot');
  d.textContent = c > 9 ? '9+' : c; d.classList.toggle('hidden', !c);
  document.querySelectorAll('[data-cnt=notifications]').forEach(e => { e.textContent = c; e.classList.toggle('hidden', !c); });
}
async function markRead(ids) {
  const set = readAll();
  for (const n of S.D.notifications.filter(n => ids.includes(n.id))) {
    if (n.dest === 'all' || n.local) set.add(n.id); else if (!n.lu) { n.lu = true; try { await DB.update('notifications', n.id, { lu: true }); } catch { } }
  }
  localStorage.setItem(readKey(), JSON.stringify([...set]));
  updateBell();
}

// ------------------------------------------------------------
// 6. INTERFACE : toast, modales, formulaires, export
// ------------------------------------------------------------
function toast(msg, type = '') { const t = document.createElement('div'); t.className = 'toast ' + type; t.textContent = msg; $('#toast').appendChild(t); setTimeout(() => t.remove(), 3200); }
function closeModal() { const m = $('#modal'); if (m.classList.contains('hidden')) return; m.classList.add('hidden'); m.innerHTML = ''; const r = S.retourFocus; S.retourFocus = null; if (r && r.isConnected) r.focus({ preventScroll: true }); }
function openModal({ title, body, ok = 'Enregistrer', okClass = 'btn-p', onOk, wide, noFooter }) {
  const m = $('#modal');
  if (m.classList.contains('hidden')) S.retourFocus = document.activeElement;
  m.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-labelledby="modalT" style="${wide ? 'max-width:820px' : ''}"><div class="modal-h"><h3 id="modalT">${title}</h3><button class="icon-btn" type="button" data-close aria-label="Fermer">${IC.x}</button></div>
  <div class="modal-b">${body}</div>${noFooter ? '' : `<div class="modal-f"><button class="btn btn-o" data-close>Annuler</button>${onOk ? `<button class="btn ${okClass}" data-ok>${ok}</button>` : ''}</div>`}</div>`;
  m.classList.remove('hidden');
  setTimeout(() => { const f = m.querySelector('.modal-b input:not([type=hidden]):not([disabled]),.modal-b select,.modal-b textarea') || m.querySelector('.modal-b button,.modal-b a[href]') || m.querySelector('[data-close]'); f?.focus({ preventScroll: true }); }, 60);
  m.querySelectorAll('[data-close]').forEach(b => b.onclick = closeModal);
  m.onclick = e => { if (e.target === m) closeModal(); };
  const okb = m.querySelector('[data-ok]');
  if (okb) okb.onclick = async () => { okb.disabled = true; try { const r = await onOk(m); if (r !== false) closeModal(); } catch (e) { console.error(e); toast(e.message || 'Erreur', 'bad'); } finally { okb.disabled = false; } };
  return m;
}
function fieldHTML(f, v) {
  const id = 'f_' + f.k, req = f.req ? ' <span style="color:var(--rouge)">*</span>' : '';
  let input;
  if (f.type === 'select') input = `<select class="inp" id="${id}">${f.empty !== false ? '<option value="">— Choisir —</option>' : ''}${f.options.map(o => { const [ov, ol] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(ov)}" ${String(v ?? '') === String(ov) ? 'selected' : ''}>${esc(ol)}</option>`; }).join('')}</select>`;
  else if (f.type === 'textarea') input = `<textarea class="inp" id="${id}" rows="${f.rows || 3}" placeholder="${esc(f.ph || '')}">${esc(v ?? '')}</textarea>`;
  else if (f.type === 'checks') input = `<div class="chk" id="${id}">${f.options.map(o => { const [ov, ol] = Array.isArray(o) ? o : [o, o]; return `<label><input type="checkbox" value="${esc(ov)}" ${(v || []).includes(ov) ? 'checked' : ''}> ${esc(ol)}</label>`; }).join('') || '<span class="muted small">Aucune option</span>'}</div>`;
  else input = `<input class="inp" id="${id}" type="${f.type || 'text'}" value="${esc(v ?? '')}" placeholder="${esc(f.ph || '')}" ${f.min != null ? `min="${f.min}"` : ''} ${f.max != null ? `max="${f.max}"` : ''} ${f.step ? `step="${f.step}"` : ''}>`;
  return `<div class="fld" data-k="${f.k}"><label for="${id}">${esc(f.label)}${req}</label>${input}${f.hint ? `<div class="hint">${f.hint}</div>` : ''}</div>`;
}
function readForm(m, fields) {
  const v = {};
  fields.forEach(f => {
    const el = m.querySelector('#f_' + f.k); if (!el) return;
    if (f.type === 'checks') v[f.k] = [...el.querySelectorAll('input:checked')].map(i => i.value);
    else if (f.type === 'number') v[f.k] = el.value === '' ? '' : Number(el.value);
    else v[f.k] = el.value.trim();
  });
  return v;
}
function formModal({ title, fields, values = {}, ok, onSubmit, intro = '' }) {
  const rows = []; for (let i = 0; i < fields.length; i++) { const f = fields[i]; if (f.half && fields[i + 1]?.half) { rows.push(`<div class="frow">${fieldHTML(f, values[f.k])}${fieldHTML(fields[i + 1], values[fields[i + 1].k])}</div>`); i++; } else rows.push(fieldHTML(f, values[f.k])); }
  const m = openModal({
    title, ok, body: intro + rows.join(''), onOk: async (m) => {
      const v = readForm(m, fields);
      for (const f of fields) { const box = m.querySelector(`[data-k="${f.k}"]`); if (f.req && box && box.style.display !== 'none' && (v[f.k] === '' || (Array.isArray(v[f.k]) && !v[f.k].length))) { toast(`Champ obligatoire : ${f.label}`, 'bad'); return false; } }
      return onSubmit(v, m);
    }
  });
  const apply = () => { const v = readForm(m, fields); fields.forEach(f => { if (f.when) { const box = m.querySelector(`[data-k="${f.k}"]`); if (box) box.style.display = f.when(v) ? '' : 'none'; } }); fields.forEach(f => f.onChange && f.onChange(v, m)); };
  m.querySelectorAll('input,select,textarea').forEach(el => el.addEventListener('change', apply));
  apply();
  return m;
}
function confirmBox(msg, onYes, ok = 'Confirmer', cls = 'btn-d') { openModal({ title: 'Confirmation', body: `<p>${msg}</p>`, ok, okClass: cls, onOk: onYes }); }
function exportCSV(name, headers, rows) {
  const q = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = '﻿' + [headers.map(q).join(';'), ...rows.map(r => r.map(q).join(';'))].join('\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = `${name}_${TODAY()}.csv`; a.click();
}
const empty = (txt, icon = IC.info) => `<div class="empty">${icon}<div>${txt}</div></div>`;
const roBanner = () => can(S.page) || isStudent() ? '' : `<div class="ro-banner">${I('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', 'width="16" height="16"')} Consultation seule : votre rôle ne permet pas de modifier cette rubrique.</div>`;
const kpi = (ic, cls, v, l) => `<div class="card kpi"><div class="ic ${cls}">${ic}</div><div><div class="v">${v}</div><div class="l">${l}</div></div></div>`;
const formationOpts = D => myFormations(D).map(f => [f.id, f.titre]);

// Délégation d'événements : chaque bouton porte data-act="nom" (+ data-id…)
const ACT = {};
document.addEventListener('click', e => {
  const a = e.target.closest('[data-act]'); if (!a) return;
  const fn = ACT[a.dataset.act]; if (fn) { e.preventDefault(); fn(a.dataset, a); }
});

// ------------------------------------------------------------
// 7. NAVIGATION
// ------------------------------------------------------------



// ------------------------------------------------------------
// v34 · MOTION DESIGN : apparition en cascade, compteurs, pastille de menu qui glisse, éclat sous le doigt, barre de lecture.
// Tout passe par transform/opacity (fluide sur téléphone) et s'arrête si « réduire les animations » est activé.
// ------------------------------------------------------------
const MO_OK = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;
const MO_SEL = '.fh,.wk,.goal,.next,.card,.tile,.dvm-c,.ring-c,.qa-i,.prow,.list-i,.alert,.sec-h,.kpi';
function mouvement() {
  const v = $('#view'); if (!v) return;
  if (!MO_OK()) { v.querySelectorAll('.mo').forEach(e => e.classList.add('mo-in')); return; }
  // 1. apparition en cascade (au plus 14 éléments retardés, le reste apparaît à l'entrée dans l'écran)
  const els = [...v.querySelectorAll(MO_SEL)].filter(e => !e.closest('.mo') && !e.closest('.dv'));
  els.forEach((e, i) => { e.classList.add('mo'); e.style.setProperty('--i', Math.min(i, 14)); });
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('mo-in'); io.unobserve(x.target); } }), { threshold: .06, rootMargin: '0px 0px -4% 0px' }) : null;
  els.forEach(e => io ? io.observe(e) : e.classList.add('mo-in'));
  setTimeout(() => els.forEach(e => e.classList.add('mo-in')), 1800); // filet de sécurité : tout est visible quoi qu'il arrive
  // 2. compteurs : les chiffres montent jusqu'à leur valeur
  v.querySelectorAll('.kpi .v,.ring b,.hx-val,.fh-big b,.goal-ring b').forEach(el => {
    const t = el.firstChild; if (!t || t.nodeType !== 3) return;
    const m = t.nodeValue.match(/^(\s*)(\d[\d\s\u202f\u00a0]*)(?:([.,])(\d+))?(.*)$/s); if (!m) return;
    const ent = parseInt(m[2].replace(/\D/g, ''), 10), dec = m[4] || '', fin = +(ent + '.' + (dec || '0')), sep = m[3] || ',';
    if (!isFinite(fin) || ent > 1e7) return;
    const gr = /[\s\u202f\u00a0]/.test(m[2]), t0 = performance.now(), dur = 900;
    const fmt = n => { const e = Math.floor(n), d = dec ? (n - e).toFixed(dec.length).slice(2) : ''; return m[1] + (gr ? e.toLocaleString('fr-FR') : String(e)) + (dec ? sep + d : '') + m[5]; };
    const fin_txt = t.nodeValue; t.nodeValue = fmt(0);
    (function f(now) { if (!t.isConnected) return; const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3); if (k < 1) { t.nodeValue = fmt(fin * e); requestAnimationFrame(f); } else t.nodeValue = fin_txt; })(t0);
  });
  pastilleMenu();
}
// 3. pastille verte qui glisse d'un onglet à l'autre (menu du bas)
function pastilleMenu() {
  const b = document.getElementById('bottom'); if (!b) return;
  let p = b.querySelector('.mo-pill'); if (!p) { p = document.createElement('span'); p.className = 'mo-pill'; p.setAttribute('aria-hidden', 'true'); b.prepend(p); }
  const a = b.querySelector('a.on'); if (!a) { p.style.opacity = 0; return; }
  const r = a.getBoundingClientRect(), q = b.getBoundingClientRect();
  if (!r.width) return;
  p.style.opacity = 1; p.style.width = r.width + 'px'; p.style.height = r.height + 'px'; p.style.transform = `translate(${r.left - q.left}px,${r.top - q.top}px)`;
}
// 4. éclat de couleur sous le doigt / la souris + 5. barre de lecture
(function motionGlobal() {
  if (window.__moG) return; window.__moG = true;
  const bar = document.createElement('div'); bar.id = 'sbar'; bar.setAttribute('aria-hidden', 'true'); document.body.appendChild(bar);
  let tk = false;
  addEventListener('scroll', () => { if (tk) return; tk = true; requestAnimationFrame(() => { tk = false; const h = document.documentElement; const m = h.scrollHeight - innerHeight; bar.style.transform = `scaleX(${m > 0 ? Math.min(1, scrollY / m) : 0})`; }); }, { passive: true });
  document.addEventListener('pointerdown', e => {
    if (!MO_OK()) return; const b = e.target.closest('.btn,.tile,.dvm-c,.qa-i,#bottom a,.nav-a,.chip'); if (!b) return;
    const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 1.6, s = document.createElement('i'); s.className = 'rip';
    s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    if (getComputedStyle(b).position === 'static') b.style.position = 'relative';
    b.classList.add('rip-h'); b.appendChild(s); setTimeout(() => s.remove(), 650);
  }, { passive: true });
  document.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || !MO_OK()) return; const c = e.target.closest('.card,.tile,.dvm-c,.ring-c'); if (!c) return; const r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px'); }, { passive: true });
  addEventListener('hashchange', () => setTimeout(pastilleMenu, 30)); addEventListener('resize', pastilleMenu);
})();
async function render() {
  const allowed = navMoi().filter(p => !p.startsWith('|'));
  let p = (location.hash.match(/^#\/(\w+)/) || [])[1] || 'home';
  if (!allowed.includes(p)) p = 'home';
  if (unifieA()) { const r = porteurA(p); if (r && r !== S.role) { S.role = r; S.D = {}; } }
  S.page = p;
  document.body.classList.toggle('on-home', p === 'home');
  document.querySelectorAll('[data-go]').forEach(a => { a.classList.toggle('on', a.dataset.go === p); if (a.dataset.go === p) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  $('#title').innerHTML = `<span class="crumb">${esc(sectionDe(p))}</span>${esc(PAGE_META[p][0])}`;
  document.title = PAGE_META[p][0] + ' · CVPB Académie';
  const v = $('#view');
  v.innerHTML = '<div class="sk" aria-busy="true" aria-label="Chargement"><i class="sk-h"></i><i class="sk-c"></i><i class="sk-c"></i><i class="sk-c s"></i></div>';
  try {
    const D = await loadData();
    v.innerHTML = bandeauApercu() + await PAGES[p](D);
    updateBell(); paintTheme(); animer(); inviterVisite(); mouvement();
    reprendreExamen(D);
    window.scrollTo(0, 0);
  } catch (e) { console.error(e); v.innerHTML = `<div class="alert bad">${IC.alert}<div>Impossible de charger cette page : ${esc(e.message)}</div></div>`; }
}
const rerender = async () => { await refresh(); render(); };

// ------------------------------------------------------------
// 8. PAGES
// ------------------------------------------------------------
const PAGES = {};

// ------------------------------------------------------------
// 7 bis. INTERFACE « FLOW » (v18) : avatars, navigation flottante, accueil, profil, aide
// ------------------------------------------------------------
const PLUS = I('<path d="M12 5v14M5 12h14"/>');
const SEARCH = I('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>');
const FLECHE = I('<path d="M5 12h14M13 6l6 6-6 6"/>');
const CHEV = I('<path d="m9 6 6 6-6 6"/>', 'class="chev"');
const OEIL = I('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>');
const AIDE_IC = I('<circle cx="12" cy="12" r="9.5"/><path d="M9.4 9.2a2.7 2.7 0 0 1 5.2 1c0 1.8-2.6 2.3-2.6 4"/><path d="M12 17.6h.01"/>');
const SORTIE = I('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>');
/* Une couleur par rubrique : l'interface reste colorée mais cohérente */
const PCOL = { messeances: '#7ee0c3', cours: '#7ee0c3', bulletin: '#ffcf6b', bulletins: '#ffcf6b', home: '#9cf06a', calendrier: '#7db3ff', validations: '#5fe08a', formations: '#c2a9ff', apprenants: '#5fdcea', seances: '#9cf06a', exercices: '#ffcf6b', quiz: '#ff86b6', aides: '#7db3ff', assiduite: '#5fe08a', sanctions: '#ff7b7b', paiements: '#ffcf6b', informations: '#c2a9ff', annonces: '#ff9f6b', notifications: '#9cf06a', utilisateurs: '#5fdcea', equipe: '#c2a9ff', parametres: '#a7b8ab', donnees: '#ff86b6', mesformations: '#c2a9ff', aide: '#7db3ff', mesquiz: '#ff86b6', mesnotes: '#ffcf6b', mespaiements: '#5fe08a', mesbillets: '#ffcf6b', discipline: '#ff7b7b', profil: '#9cf06a' };

// ---------- Avatars : un avatar par utilisateur (généré, puis personnalisable) ----------
const AV_PAL = [['#d4f77c', '#79e08a'], ['#e2d6ff', '#b39bff'], ['#b8f3f6', '#6fd0e0'], ['#ffe49a', '#ffbd5c'], ['#ffd0e3', '#ff96c0'], ['#cfe2ff', '#94b9ff'], ['#c4f8e2', '#6fe0b6'], ['#ffd6c8', '#ffa486'], ['#d6dbff', '#a3a9ff'], ['#f8eeae', '#e8cf5f'], ['#f0d4ff', '#d29af5'], ['#dfe9e2', '#b2c8b8']];
const AV_SYM = {
  init: ['Initiales', null],
  code: ['Code', '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 4l-4 16"/>'],
  robot: ['Robot', '<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M9.5 16h5"/>'],
  puce: ['Puce', '<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/>'],
  terminal: ['Terminal', '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m7 9 3 3-3 3M13 15h4"/>'],
  fusee: ['Fusée', '<path d="M5 15c-1 1-1.5 4-1.5 4s3-.5 4-1.5M14 4c3-1 6-1 6-1s0 3-1 6l-7 7-5-5 7-7Z"/><circle cx="15" cy="9" r="1.5"/>'],
  ia: ['IA', '<path d="M12 3v3M12 18v3M3 12h3M18 12h3"/><circle cx="12" cy="12" r="5"/><path d="M10 12h4M12 10v4"/>'],
  reseau: ['Réseau', '<circle cx="12" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M12 7v5M12 12l-6 5M12 12l6 5"/>'],
  bouclier: ['Sécurité', '<path d="M12 3 5 6v6c0 4 3 7 7 9 4-2 7-5 7-9V6l-7-3Z"/><path d="m9 12 2 2 4-4"/>'],
  design: ['Design', '<path d="m14 4 6 6-9 9H5v-6l9-9Z"/><path d="m12 6 6 6"/>'],
  video: ['Vidéo', '<rect x="3" y="7" width="13" height="11" rx="2"/><path d="m16 11 5-3v9l-5-3"/>'],
  nuage: ['Cloud', '<path d="M7 18h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.5 1.5A3.5 3.5 0 0 0 7 18Z"/>'],
  eclair: ['Énergie', '<path d="M13 3 5 14h6l-1 7 8-11h-6l1-7Z"/>'],
  globe: ['Web', '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>'],
  manette: ['Jeu', '<rect x="2" y="7" width="20" height="10" rx="5"/><path d="M7 10v4M5 12h4M15 11h.01M18 13h.01"/>'],
  livre: ['Savoir', '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5Z"/><path d="M8 7h7"/>']
};
const hashStr = s => [...String(s || '')].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const avLocal = em => { try { return localStorage.getItem('cvpba_av_' + lower(em)); } catch { return null; } };
function avatarDe(email) {
  const v = (S.profils || {})[lower(email)] || avLocal(email);
  if (v) { const [p, s] = String(v).split(':'); if (/^\d{1,2}$/.test(p) && AV_PAL[+p] && Object.hasOwn(AV_SYM, s)) return { p: +p, s }; }
  return { p: hashStr(lower(email)) % AV_PAL.length, s: 'init' };
}
function avatarHTML(email, nom, cls = '', a) {
  a = a || avatarDe(email); const [c1, c2] = AV_PAL[a.p], sym = AV_SYM[a.s]?.[1];
  return `<span class="av ${cls}" style="--a:${c1};--b:${c2}" aria-hidden="true">${sym ? I(sym) : esc(initials(nom || email))}</span>`;
}
const premierNom = n => { const w = String(n || '').trim().split(/\s+/); return w.find(x => x !== x.toUpperCase() || x.length < 3) || w[0] || ''; };
function majAvatars() {
  if (!S.user) return;
  const nom = S.user.nom || S.user.email;
  $('#topAv').innerHTML = avatarHTML(S.user.email, nom, 's'); $('#sideAv').innerHTML = avatarHTML(S.user.email, nom, 's');
  $('#topAv').onclick = $('#sideAv').onclick = () => go('profil');
}

// ---------- Navigation : barre latérale, barre du bas flottante, bouton + ----------
function sectionDe(p) { let s = 'CVPB Académie'; for (const x of navMoi()) { if (x.startsWith('|')) s = x.slice(1); else if (x === p) return s; } return s; }
function buildNav() {
  const items = navMoi();
  $('#nav').innerHTML = items.map(p => p.startsWith('|') ? `<div class="nav-sec">${p.slice(1)}</div>` :
    `<a class="nav-a" href="#/${p}" data-go="${p}">${PAGE_META[p][1]}<span>${PAGE_META[p][0]}</span>${p === 'notifications' ? '<span class="cnt hidden" data-cnt="notifications"></span>' : ''}</a>`).join('');
  const pages = items.filter(p => !p.startsWith('|'));
  const autres = pages.filter(p => !['home', 'notifications', 'profil'].includes(p));
  const bas = isStudent() ? ['home', 'mesformations', 'mesnotes'] : ['home', autres[0], pages.includes('notifications') ? 'notifications' : autres[1]].filter(Boolean);
  const link = p => `<a href="#/${p}" data-go="${p}">${PAGE_META[p][1]}<span>${SHORT[p] || PAGE_META[p][0].split(' ')[0]}</span>${p === 'notifications' ? '<span class="dot hidden" data-cnt="notifications"></span>' : ''}</a>`;
  $('#bottom').innerHTML = link(bas[0]) + (bas[1] ? link(bas[1]) : '<span></span>') + `<button type="button" class="fab" id="bFab" aria-label="Actions rapides" aria-expanded="false">${PLUS}</button>` + (bas[2] ? link(bas[2]) : '<span></span>') + `<button type="button" class="bm" data-menu aria-expanded="false" aria-controls="side">${IC.more}<span>Menu</span></button>`;
  document.querySelectorAll('[data-go]').forEach(a => a.onclick = e => { e.preventDefault(); go(a.dataset.go); });
  document.querySelector('[data-menu]').onclick = () => toggleSide();
  $('#bFab').onclick = () => actionsRapides($('#bFab'));
  let fd = $('#fabDesk');
  if (!fd) { fd = document.createElement('button'); fd.id = 'fabDesk'; fd.type = 'button'; fd.innerHTML = PLUS + '<span>Actions rapides</span>'; document.body.appendChild(fd); }
  fd.setAttribute('aria-expanded', 'false'); fd.onclick = () => actionsRapides(fd);
  majAvatars();
}
function toggleSide(force) {
  const open = typeof force === 'boolean' ? force : !$('#side').classList.contains('open');
  $('#side').classList.toggle('open', open); $('#scrim').classList.toggle('hidden', !open);
  document.querySelector('[data-menu]')?.setAttribute('aria-expanded', String(open));
  const tel = matchMedia('(max-width:860px)').matches;
  $('#main').inert = open && tel;
  if (tel && open) { $('#side').setAttribute('role', 'dialog'); $('#side').setAttribute('aria-modal', 'true'); } else { $('#side').removeAttribute('role'); $('#side').removeAttribute('aria-modal'); }
  if (open && matchMedia('(max-width:860px)').matches) setTimeout(() => $('#nav .nav-a.on, #nav .nav-a')?.focus(), 60);
}
function go(p) { fermerActions(); if (location.hash !== '#/' + p) location.hash = '#/' + p; else render(); toggleSide(false); }
window.addEventListener('hashchange', () => { fermerActions(); if (S.user) render(); });

/* Bouton + : menu volant d'actions rapides adapté au rôle (il ouvre la rubrique concernée) */
function actionsDuRole() {
  const ok = p => navMoi().includes(p);
  const L = isStudent()
    ? [['aide', 'Demander de l\'aide'], ['mesquiz', 'Mes évaluations'], ['calendrier', 'Mon calendrier'], ['mespaiements', 'Mes paiements'], ['profil', 'Mon avatar']]
    : [['seances', 'Faire l\'appel'], ['exercices', 'Saisir des notes'], ['quiz', 'Évaluations en ligne'], ['calendrier', can('calendrier') ? 'Programmer une activité' : 'Calendrier'], ['annonces', 'Envoyer une annonce'], ['paiements', 'Situation financière'], ['apprenants', 'Apprenants'], ['informations', 'Informations']];
  return L.filter(([p]) => ok(p)).slice(0, 5);
}
function actionsRapides(btn) {
  if ($('.fab-menu')) return fermerActions();
  const L = actionsDuRole(); if (!L.length) return;
  const sc = document.createElement('div'); sc.className = 'fab-scrim'; sc.onclick = fermerActions;
  const m = document.createElement('nav'); m.className = 'fab-menu' + (btn.id === 'fabDesk' ? ' desk' : ''); m.setAttribute('aria-label', 'Actions rapides');
  m.innerHTML = L.slice().reverse().map(([p, l], i) => `<a href="#/${p}" style="--c:${PCOL[p]};animation-delay:${(L.length - 1 - i) * 0.04}s">${esc(l)}<i>${PAGE_META[p][1]}</i></a>`).join('');
  document.body.append(sc, m); btn.setAttribute('aria-expanded', 'true'); S.fabBtn = btn;
  m.querySelectorAll('a').forEach(a => a.onclick = () => setTimeout(fermerActions, 0));
  m.addEventListener('keydown', e => {
    const A = [...m.querySelectorAll('a')], i = A.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); A[(i + (e.key === 'ArrowDown' ? 1 : -1) + A.length) % A.length].focus(); }
    else if (e.key === 'Tab') { e.preventDefault(); A[(i + (e.shiftKey ? -1 : 1) + A.length) % A.length].focus(); }
  });
  m.addEventListener('focusout', e => { if (!m.contains(e.relatedTarget) && e.relatedTarget !== btn) setTimeout(() => { if (!m.contains(document.activeElement)) fermerActions(); }, 0); });
  setTimeout(() => m.querySelector('a')?.focus(), 50);
}
function fermerActions() {
  document.querySelectorAll('.fab-menu,.fab-scrim').forEach(x => x.remove());
  if (S.fabBtn) { S.fabBtn.setAttribute('aria-expanded', 'false'); S.fabBtn = null; }
}
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || window.__visite) return;
  if ($('.fab-menu')) { const b = S.fabBtn; fermerActions(); b?.focus(); return; }
  if (!$('#modal').classList.contains('hidden')) { closeModal(); return; }
  if ($('#side').classList.contains('open')) { toggleSide(false); document.querySelector('[data-menu]')?.focus(); }
});
document.addEventListener('keydown', e => {
  if (!S.user || window.__visite || !((e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey))) return;
  e.preventDefault(); ACT.chercher();
});

// ---------- Fenêtres accessibles (rôle dialog, focus, retour du focus) ----------
function piegeFocus(e) {
  const m = $('#modal'); if (e.key !== 'Tab' || m.classList.contains('hidden') || window.__visite) return;
  const F = [...m.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex="0"]')].filter(x => x.offsetParent);
  if (!F.length) return; const a = F[0], z = F[F.length - 1];
  if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
  else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
}
document.addEventListener('keydown', piegeFocus);
/* le panneau Menu ouvert sur téléphone garde le focus (la barre du bas reste joignable pour le refermer) */
document.addEventListener('keydown', e => {
  if (e.key !== 'Tab' || !$('#side').classList.contains('open') || !matchMedia('(max-width:860px)').matches) return;
  const F = [...$('#side').querySelectorAll('a[href],button:not([disabled])'), document.querySelector('[data-menu]')].filter(x => x && x.offsetParent);
  const i = F.indexOf(document.activeElement); e.preventDefault();
  F[i < 0 ? 0 : (i + (e.shiftKey ? -1 : 1) + F.length) % F.length].focus();
});

// ---------- Accueil ----------
const salut = () => { const h = new Date().getHours(); return h < 5 ? 'Bonne nuit' : h < 18 ? 'Bonjour' : 'Bonsoir'; };
const PHRASES = ['Prêt(e) à apprendre quelque chose de nouveau aujourd\'hui ?', 'Une séance de plus, une compétence de plus.', 'Le code s\'apprend une ligne à la fois.', 'Chaque séance compte pour ta progression.'];
function bannerArt() {
  return `<svg class="art" viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
  <linearGradient id="bgA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b2a17"/><stop offset=".6" stop-color="#0a1a10"/><stop offset="1" stop-color="#1e1440"/></linearGradient>
  <radialGradient id="soleil" cx=".78" cy=".3" r=".35"><stop offset="0" stop-color="#d9ff8a" stop-opacity=".95"/><stop offset=".35" stop-color="#9cf06a" stop-opacity=".45"/><stop offset="1" stop-color="#9cf06a" stop-opacity="0"/></radialGradient>
  <linearGradient id="m1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f7a43"/><stop offset="1" stop-color="#0d2516"/></linearGradient>
  <linearGradient id="m2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b4f2c"/><stop offset="1" stop-color="#081409"/></linearGradient></defs>
  <rect width="400" height="170" fill="url(#bgA)"/><rect width="400" height="170" fill="url(#soleil)"/>
  <g stroke="#9cf06a" stroke-opacity=".14">${Array.from({ length: 9 }, (_, i) => `<path d="M0 ${20 + i * 18}h400"/>`).join('')}</g>
  <path d="M0 120 60 72l40 30 55-58 50 46 45-30 60 50 50-34 40 24v70H0Z" fill="url(#m1)" opacity=".9"/>
  <path d="M0 140 70 104l50 22 60-40 60 42 55-26 55 30 50-16v54H0Z" fill="url(#m2)"/>
  <g fill="#c8ff8a">${[[60, 72], [155, 44], [205, 90], [250, 60], [310, 110], [360, 76]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="2.4"><animate attributeName="opacity" values=".3;1;.3" dur="${2.2 + i * .4}s" repeatCount="2"/></circle>`).join('')}</g>
  <path d="M60 72 155 44 205 90 250 60 310 110 360 76" fill="none" stroke="#c8ff8a" stroke-opacity=".45" stroke-dasharray="3 5"/>
  <g font-family="JetBrains Mono,monospace" font-size="9" fill="#9cf06a" fill-opacity=".35"><text x="18" y="26">01001</text><text x="300" y="150">&lt;/&gt;</text><text x="120" y="22">{ }</text></g></svg>`;
}
function heroX({ name, label, value, sub }) {
  const lien = isStudent() ? 'mesformations' : navMoi().includes('formations') ? 'formations' : 'calendrier';
  const phrase = PHRASES[new Date().getDate() % PHRASES.length];
  return `<section class="greet"><button type="button" class="av-btn" data-act="profil" aria-label="Mon profil">${avatarHTML(S.user.email, S.user.nom || name, 'l')}</button><div class="g-t"><p>${salut()},</p><p class="g-nom">${esc(premierNom(name))} <span class="wave" aria-hidden="true">👋</span></p><p>${phrase}</p></div></section>
  <button class="ask" type="button" data-act="chercher">${SEARCH}<span>Rechercher une formation, une page, un apprenant…</span><kbd class="hide-m">Ctrl K</kbd><i class="ask-go">${FLECHE}</i></button>
  <div class="fx-top"><div class="card focus"><small>${label}</small><div class="hx-val">${value}</div><p>${sub}</p></div>
  <a class="banner" href="#/${lien}">${bannerArt()}<h3>Petits pas aujourd'hui, grandes compétences demain.</h3><p>${isStudent() ? 'Retrouve tes formations et ta progression.' : 'Formations, séances et résultats de l\'Académie.'}</p><span class="go">${FLECHE}</span></a></div>`;
}
/* Anneaux de progression : [{v, max, txt, label, c, href}] */
function anneaux(L) {
  const C = 2 * Math.PI * 38;
  return `<div class="sec-h"><h3>Ma progression</h3></div><div class="rings">${L.map(x => {
    const p = x.v == null || !x.max ? 0 : Math.max(0, Math.min(1, x.v / x.max));
    const tag = x.href ? `a href="#/${x.href}"` : 'div';
    return `<${tag} class="ring-c"><span class="ring" style="--c:${x.c}"><svg viewBox="0 0 86 86" aria-hidden="true"><circle class="tr" cx="43" cy="43" r="38" fill="none" stroke-width="7"/><circle class="pr" cx="43" cy="43" r="38" fill="none" stroke-width="7" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${C.toFixed(1)}" data-off="${(C * (1 - p)).toFixed(1)}"/></svg><b>${x.txt}</b></span><span>${x.label}</span></${tag.split(' ')[0]}>`;
  }).join('')}</div>`;
}
const quickBar = pages => `<div class="qa">${pages.slice(0, 4).map(p => `<a class="qa-i" href="#/${p}" style="--c:${PCOL[p] || '#9cf06a'}"><span>${PAGE_META[p][1]}</span>${SHORT[p] || PAGE_META[p][0].split(' ')[0]}</a>`).join('')}</div>`;
const tiles = (title, pages) => pages.length ? `<div class="sec-h"><h3>${title}</h3></div><div class="tiles">${pages.slice(0, 10).map(p => { const c = PCOL[p] || '#9cf06a'; return `<a class="tile" href="#/${p}"><span style="background:color-mix(in srgb,${c} 16%,transparent);color:${c}">${PAGE_META[p][1]}</span>${PAGE_META[p][0]}</a>`; }).join('')}</div>` : '';
const statPair = (a, b) => `<div class="sp2"><div class="stc dark"><span class="stc-ic">${ARROW_DN}</span><div class="stc-wm">${ARROW_DN}</div><small>${a[0]}</small><b>${a[1]}</b></div><div class="stc vif"><span class="stc-ic">${ARROW_UP}</span><div class="stc-wm">${ARROW_UP}</div><small>${b[0]}</small><b>${b[1]}</b></div></div>`;

/* Animations après rendu : anneaux tracés, chiffres comptés */
function animer() {
  const v = $('#view');
  /* boutons faits d'une seule icône : nom lisible par les lecteurs d'écran */
  v.querySelectorAll('button,a').forEach(b => { if (b.textContent.trim() || b.getAttribute('aria-label')) return; const t = b.title || (AIDE_ACT[b.dataset.act] || '').split(/[:.]/)[0]; if (t) b.setAttribute('aria-label', t); });
  v.querySelectorAll('select:not([aria-label]),input:not([aria-label])').forEach(c => { if (c.id && v.querySelector(`label[for="${c.id}"]`) || c.closest('label') || c.type === 'checkbox' || c.type === 'radio' || c.type === 'hidden') return; const t = c.tagName === 'SELECT' ? 'Filtrer : ' + (c.options[0]?.textContent || '').trim() : c.placeholder; if (t) c.setAttribute('aria-label', t.replace(/…$/, '')); });
  v.querySelectorAll('button[data-act][data-id]').forEach(b => { const n = b.closest('tr,.list-i')?.querySelector('.strong,.t')?.textContent.trim(); const base = b.getAttribute('aria-label') || b.textContent.trim(); if (n && base && !base.includes(n)) b.setAttribute('aria-label', `${base} · ${n}`); }); v.classList.remove('anim'); void v.offsetWidth; v.classList.add('anim');
  clearTimeout(animer.t); animer.t = setTimeout(() => v.classList.remove('anim'), 1200);
  requestAnimationFrame(() => requestAnimationFrame(() => v.querySelectorAll('.ring .pr').forEach(c => c.style.strokeDashoffset = c.dataset.off)));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { v.querySelectorAll('svg animate').forEach(a => a.remove()); return; }
  v.querySelectorAll('.kpi .v,.hx-val,.stc b,.ring b,.p-stats b').forEach(el => {
    const n = el.firstChild; if (!n || n.nodeType !== 3) return;
    const t = n.textContent, m = t.match(/^(\s*)(\d[\d\s  ]*)(.*)$/s); if (!m) return;
    const fin = Number(m[2].replace(/\D/g, '')); if (!(fin > 0) || fin > 1e8 || /[.,]\d/.test(m[3].slice(0, 2))) return;
    const t0 = performance.now(), d = 800, fmt = x => m[1] + Math.round(x).toLocaleString('fr-FR').replace(/[  ]/g, ' ') + m[3];
    const pas = now => { const k = Math.min(1, (now - t0) / d), e = 1 - Math.pow(1 - k, 3); n.textContent = fmt(fin * e); if (k < 1) requestAnimationFrame(pas); else n.textContent = t; };
    requestAnimationFrame(pas);
  });
}

// ---------- Recherche ----------
ACT.chercher = () => {
  const D = S.D || {}, pages = navMoi().filter(p => !p.startsWith('|'));
  const res = q => {
    q = lower(q); const R = [];
    pages.forEach(p => { if (!q || lower(PAGE_META[p][0]).includes(q)) R.push(`<a class="ifc" href="#/${p}" data-x><span class="ifc-ic" style="--c:${PCOL[p] || '#9cf06a'}">${PAGE_META[p][1]}</span><span><b>${esc(PAGE_META[p][0])}</b><small>${esc(sectionDe(p))}</small></span></a>`); });
    if (q) (D.formations || []).filter(f => lower(f.titre).includes(q)).slice(0, 8).forEach(f => R.push(`<a class="ifc" href="#/${isStudent() ? 'mesformations' : pages.includes('formations') ? 'formations' : 'calendrier'}" data-x><span class="ifc-ic" style="--c:#c2a9ff">${IC.book}</span><span><b>${esc(f.titre)}</b><small>Formation${f.formateurNom ? ' · ' + esc(f.formateurNom) : ''}</small></span></a>`));
    if (q && !isStudent() && pages.includes('apprenants')) (D.apprenants || []).filter(a => lower(`${a.nom} ${a.prenoms} ${a.matricule}`).includes(q)).slice(0, 8).forEach(a => R.push(`<button type="button" class="ifc" data-act="fiche" data-id="${esc(a.id)}">${avatarHTML(a.id, a.nom + ' ' + a.prenoms, 'm')}<span><b>${esc(a.nom)} ${esc(a.prenoms)}</b><small>${esc(a.matricule)} · ${esc(a.niveau || '')}</small></span></button>`));
    return R.length ? `<div class="sheet-grid">${R.join('')}</div>` : `<div class="empty">${SEARCH}<div>Aucun résultat pour « ${esc(q)} ».</div></div>`;
  };
  const m = openModal({ title: 'Rechercher', noFooter: true, body: `<input class="inp search" id="qGlob" type="search" aria-label="Rechercher dans l'Académie" placeholder="Formation, rubrique${!isStudent() ? ', apprenant' : ''}…" autocomplete="off" style="max-width:none"><div id="rGlob" aria-live="polite" style="margin-top:12px">${res('')}</div>` });
  const lier = () => m.querySelectorAll('[data-x]').forEach(a => a.addEventListener('click', closeModal));
  lier(); $('#qGlob').oninput = e => { $('#rGlob').innerHTML = res(e.target.value); lier(); }; setTimeout(() => $('#qGlob')?.focus(), 60);
};
ACT.profil = () => go('profil');

// ---------- Profil : avatar personnalisable ----------
PAGES.profil = D => {
  const me = S.user.email, nom = S.user.nom || me, a = avatarDe(me); S.avEdit = { ...a };
  const stats = isStudent() ? (() => { const ap = D.apprenants?.[0], ps = presStats(D, me), m = moyenne(D, me); return [[(ap?.formations || []).length, 'Formations'], [m == null ? '—' : m.toFixed(1), 'Moyenne /20'], [ps.taux == null ? '—' : ps.taux + ' %', 'Assiduité']]; })()
    : [[(D.formations || []).length, 'Formations'], [(D.apprenants || []).filter(x => x.statut !== 'Abandon').length, 'Apprenants'], [unreadCount(), 'Non lues']];
  const ligne = (ic, c, t, attrs) => `<${attrs.startsWith('href') ? 'a' : 'button type="button"'} class="list-i" ${attrs} style="width:100%;border-left:0;border-right:0;border-bottom:0;background:none;font:inherit;text-align:left"><span class="ifc-ic" style="--c:${c}">${ic}</span><span class="t">${t}</span>${CHEV}</${attrs.startsWith('href') ? 'a' : 'button'}>`;
  const reel = S.reel?.role || S.role;
  return `<div class="fx">
  <div class="card prof"><span id="avPrev">${avatarHTML(me, nom, 'xl')}</span><h2>${esc(nom)}</h2><div class="p-sub">${esc((S.role !== 'etudiant' && titreAca(S.user)) || ROLES[S.role])} · ${esc(me)}</div>
    <div class="p-stats">${stats.map(([v, l]) => `<div><b>${v}</b><small>${l}</small></div>`).join('')}</div></div>
  <div class="card"><div class="card-h"><h3>Mon avatar</h3></div><div class="card-b">
    <p class="small muted" style="margin-bottom:6px">Choisissez une couleur puis un symbole. Votre avatar apparaît dans l'en-tête et dans les listes de l'Académie.</p>
    <div class="pal-row" role="group" aria-label="Couleur">${AV_PAL.map(([c1, c2], i) => `<button type="button" class="pal" data-act="avPal" data-i="${i}" aria-pressed="${i === a.p}" aria-label="Couleur ${i + 1}" style="--a:${c1};--b:${c2}"></button>`).join('')}</div>
    <div class="av-grid" role="group" aria-label="Symbole">${Object.entries(AV_SYM).map(([k, [l]]) => `<button type="button" class="av-pick" data-act="avSym" data-k="${k}" aria-pressed="${k === a.s}">${avatarHTML(me, nom, 'm', { p: a.p, s: k })}<small>${l}</small></button>`).join('')}</div>
    <div class="toolbar" style="margin:16px 0 0"><span class="sp"></span><button type="button" class="btn btn-p" data-act="avSave">Enregistrer mon avatar</button></div></div></div>
  <div class="card p-menu">
    ${isStudent() ? ligne(IC.book, '#c2a9ff', 'Mes formations', 'href="#/mesformations"') + ligne(IC.star, '#ffcf6b', 'Mes notes', 'href="#/mesnotes"') : ligne(IC.home, '#9cf06a', 'Tableau de bord', 'href="#/home"')}
    ${ligne(IC.bell, '#9cf06a', 'Notifications', 'href="#/notifications"')}
    ${ligne(MOON, '#c2a9ff', 'Mode clair ou sombre', 'data-theme')}
    ${ligne(AIDE_IC, '#7db3ff', 'Visite guidée', 'data-act="visite"')}
    ${ligne(OEIL, '#5fdcea', reel === 'president' ? 'Voir comme… (lecture seule)' : 'Changer d\'application', 'data-act="interfaces"')}
    ${ligne(SORTIE, '#ff7b7b', 'Se déconnecter', 'data-act="sortir"')}
  </div></div>`;
};
const majChoixAv = () => {
  const me = S.user.email, nom = S.user.nom || me, a = S.avEdit;
  $('#avPrev').innerHTML = avatarHTML(me, nom, 'xl', a);
  document.querySelectorAll('[data-act="avPal"]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.i === a.p)));
  document.querySelectorAll('[data-act="avSym"]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.k === a.s)); b.querySelector('.av').outerHTML = avatarHTML(me, nom, 'm', { p: a.p, s: b.dataset.k }); });
};
ACT.avPal = d => { S.avEdit.p = +d.i; majChoixAv(); };
ACT.avSym = d => { S.avEdit.s = d.k; majChoixAv(); };
ACT.avSave = async () => {
  const me = lower(S.user.email), v = `${S.avEdit.p}:${S.avEdit.s}`;
  try { await DB.set('profils', me, { avatar: v, majLe: new Date().toISOString() }); S.profils = { ...(S.profils || {}), [me]: v }; toast('Avatar enregistré', 'ok'); }
  catch (e) { if (e.apercu) return toast(e.message); try { localStorage.setItem('cvpba_av_' + me, v); } catch { } toast('Avatar enregistré sur cet appareil', 'ok'); }
  majAvatars();
};
ACT.sortir = () => $('#btnOut').click();
ACT.interfaces = () => ouvrirInterfaces();
ACT.visite = () => menuVisite();

// ---------- Centre des interfaces et bandeau d'aperçu ----------
async function ouvrirInterfaces() {
  let cfg; try { cfg = await window.CVPB_INTERFACES(); } catch { cfg = null; }
  if (!cfg) return toast('Interfaces indisponibles pour le moment.');
  /* les rôles arrivent avec un émoji : on les remplace par des icônes SVG de la même famille */
  const EMO = { '🎓': ['book', '#c2a9ff'], '🗂️': ['chart', '#5fdcea'], '👑': ['shield', '#ffcf6b'], '🛡️': ['shield', '#7db3ff'], '📜': ['edit', '#c2a9ff'], '🤝': ['users', '#5fe08a'], '🧑‍🏫': ['star', '#ffcf6b'], '💰': ['money', '#5fe08a'], '🏦': ['safe', '#ffcf6b'], '📣': ['mega', '#ff9f6b'], '🎒': ['user', '#9cf06a'], '◈': ['eye', '#a7b8ab'] };
  const icone = e => { const x = EMO[e]; return x ? `<span class="ifc-ic" style="--c:${x[1]}">${IC[x[0]]}</span>` : `<span class="ifc-ic">${IC.user}</span>`; };
  const carte = (ic, nom, sous, attrs, actif) => `<button type="button" class="ifc" ${attrs} ${actif ? 'aria-current="true"' : ''}>${icone(ic)}<span><b>${esc(nom)}</b><small>${esc(sous || '')}</small></span>${actif ? '<span class="b b-v">Affiché</span>' : ''}</button>`;
  const accueil = () => {
    const m = openModal({ title: (S.reel?.role || S.role) === 'president' ? 'Voir comme…' : 'Changer d\'application', noFooter: true, wide: true, body: `<p class="small muted">${esc(cfg.intro || '')}</p>
      <p class="gl">Applications</p><div class="sheet-grid">${(cfg.apps || []).map((x, i) => carte(x.ico, x.nom, x.ici ? 'Vous y êtes' : x.sous, `data-app="${i}"`, x.ici)).join('')}</div>
      ${(cfg.groupes || []).map((g, gi) => `<p class="gl">${esc(g.titre)}</p>${g.note ? `<p class="small muted">${esc(g.note)}</p>` : ''}<div class="sheet-grid">${g.items.map((it, i) => carte(it.ico, it.nom, it.sous, `data-g="${gi}" data-i="${i}"`, it.actif)).join('')}</div>`).join('')}` });
    m.querySelectorAll('[data-app]').forEach(b => b.onclick = () => { const x = cfg.apps[+b.dataset.app]; if (x.ici) return closeModal(); location.href = x.url; });
    m.querySelectorAll('[data-g]').forEach(b => b.onclick = () => choisir(cfg.groupes[+b.dataset.g].items[+b.dataset.i]));
  };
  const choisir = async it => {
    if (!it.choisir) return it.appliquer && it.appliquer();
    const L = await it.choisir();
    const liste = q => { q = lower(q || ''); const F = L.filter(p => !q || lower(p.nom + ' ' + (p.sous || '')).includes(q)).slice(0, 80);
      return (it.sansPersonne ? carte('◈', 'Vue générale du rôle', 'Sans choisir de personne', 'data-p="-1"') : '')
        + (F.length ? F.map(p => `<button type="button" class="ifc" data-p="${L.indexOf(p)}">${avatarHTML(p.email, p.nom, 'm')}<span><b>${esc(p.nom)}</b><small>${esc(p.sous || '')}</small></span></button>`).join('') : '<div class="empty">Personne n\'occupe encore ce rôle.</div>'); };
    const m = openModal({ title: esc(it.nom), noFooter: true, wide: true, body: `<p class="small muted">${esc(it.note || 'Choisissez la personne dont vous voulez voir l\'espace. L\'aperçu est en lecture seule.')}</p>
      ${L.length > 6 ? '<input class="inp search" id="ifQ" type="search" placeholder="Nom ou adresse" autocomplete="off" style="max-width:none;margin:8px 0">' : ''}<div class="sheet-grid" id="ifL">${liste('')}</div><button type="button" class="btn btn-o" id="ifRet">Retour</button>` });
    const brancher = () => m.querySelectorAll('#ifL [data-p]').forEach(b => b.onclick = () => { const i = +b.dataset.p; closeModal(); it.appliquer(i < 0 ? null : L[i]); });
    brancher(); $('#ifRet').onclick = accueil;
    $('#ifQ') && ($('#ifQ').oninput = e => { $('#ifL').innerHTML = liste(e.target.value); brancher(); });
  };
  accueil();
}
function bandeauApercu() {
  const a = window.CVPB_APERCU?.(); if (!a) return '';
  return `<div id="apercuBan" role="status"><span class="ab-ic">${OEIL}</span><span class="ab-tx"><b>Aperçu en lecture seule · ${esc(a.texte)}</b><small>Vous voyez cet espace comme la personne le voit. Rien n'est enregistré ni envoyé.</small></span><span class="ab-act"><button type="button" class="btn btn-o btn-s" data-act="interfaces">Changer</button><button type="button" class="btn btn-p btn-s" data-act="quitterApercu">Quitter l'aperçu</button></span></div>`;
}
ACT.quitterApercu = () => quitterApercu();

// ---------- Visite guidée : découvrir l'application, ou chaque bouton de l'écran ----------
const AIDE_ECRANS = {
  home: ['Tableau de bord', "Votre résumé : progression, prochaines séances, alertes et accès rapides. Chaque rôle voit ce qui le concerne."],
  calendrier: ['Calendrier', "Toutes les séances et activités programmées, validées et annoncées, jour par jour."],
  validations: ['Validation des séances', "Les séances programmées dans CVPB Manager attendent ici leur validation avant d'être annoncées aux étudiants concernés."],
  formations: ['Formations', "Les formations de l'Académie : formateur, horaires, apprenants inscrits et progression."],
  apprenants: ['Apprenants', "Les étudiants inscrits à l'Académie, reliés à la liste officielle de CVPB Manager : assiduité, moyenne, situation de paiement."],
  seances: ['Séances & appel', "Faire l'appel d'une séance : présent, retard, absent justifié ou non. Les séances pointées dans CVPB Manager s'ajoutent automatiquement."],
  exercices: ['Exercices & notes', "Exercices, devoirs et notes par formation ; les notes validées dans CVPB Manager apparaissent ici."],
  quiz: ['Quiz & évaluations', "Créer des évaluations en ligne chronométrées : QCM, vrai/faux, textes à trous, réponses rédigées, devoirs à rendre par lien. Correction automatique et suivi des sorties de page."],
  aides: ["Demandes d'aide", "Les questions des apprenants et la compréhension moyenne (0 à 10) de chaque séance. Répondez : l'apprenant est notifié."],
  assiduite: ['Assiduité', "Le taux de présence par apprenant et par formation, y compris tutorat et activités de la communauté."],
  sanctions: ['Discipline & sanctions', "Avertissements et sanctions, avec motif et suivi. L'apprenant concerné est notifié."],
  paiements: ['Situation financière', "Les paiements des apprenants, calculés depuis le registre de CVPB Manager : T-shirt, cotisations, reste à payer."],
  informations: ['Informations', "Les informations officielles publiées par la commission Communication."],
  annonces: ['Annonces', "Les messages envoyés aux apprenants ou à une formation."],
  notifications: ['Notifications', "Toutes vos notifications : activités, paiements, notes, évaluations, aide, discipline."],
  utilisateurs: ['Utilisateurs & accès', "Qui a accès à l'Académie et avec quel rôle (repris de CVPB Manager)."],
  parametres: ['Paramètres', "Les réglages de l'Académie : montants, seuil d'assiduité, valideurs des séances."],
  donnees: ['Éditeur de données', "Réservé à la Présidence : corriger, créer ou supprimer une donnée des deux applications. À utiliser pour les vraies corrections."],
  mesformations: ['Mes formations', "Vos formations, votre assiduité séance par séance et votre moyenne."],
  messeances: ['Mes séances', "Vos prochaines séances, en ligne (Meet) ou en présentiel, votre présence et ce qu'il vous reste à remplir pour obtenir votre certificat."],
  cours: ['Certificats', "Les apprenants qui remplissent les conditions (assiduité et moyenne) et la délivrance des certificats par la CVPB Académie."],
  aide: ['Compréhension & aide', "Notez votre compréhension de chaque séance de 0 à 10 et demandez de l'aide à votre formateur ou aux tuteurs de votre spécialité : ils sont notifiés."],
  mesquiz: ['Mes évaluations', "Vos évaluations en ligne. Le chrono démarre à « Commencer » et ne s'arrête plus ; ne quittez pas la page pendant l'épreuve."],
  mesnotes: ['Mes notes', "Toutes vos notes par formation, avec votre moyenne."],
  bulletin: ['Mon bulletin', "Votre bulletin : toutes vos formations, la moyenne de chacune (théorie, exercices pratiques, projet de fin de formation) et votre moyenne générale. Vous pouvez l'imprimer ou l'enregistrer en PDF."],
  bulletins: ['Bulletins', "Le bulletin de chaque apprenant : moyenne par formation (théorie, pratique, projet de fin de formation) et moyenne générale. « Provisoire » tant qu'une rubrique n'a pas de note."],
  equipe: ['Équipe du pôle', "L'équipe du pôle académique, par fonction : responsable du pôle, coordination pédagogique, responsables de formation par spécialité, suivi et accompagnement, formateurs. Les fonctions viennent de CVPB Manager."],
  mesbillets: ['Mes billets', "Vos billets pour les sorties de la communauté (ex. Beach Party 3) : numéro, statut, montant réglé et reste à payer. Les billets sont délivrés et encaissés par la Responsable des encaissements."],
  mespaiements: ['Mes paiements', "Votre T-shirt (et le choix de sa taille), vos cotisations mois par mois et l'historique de vos paiements."],
  discipline: ['Discipline', "Vos éventuels avertissements ou sanctions et leur motif."],
  profil: ['Mon profil', "Votre identité, vos chiffres clés et votre avatar personnalisable, plus les réglages : thème, visite guidée, déconnexion."]
};
const AIDE_ACT = {
  rangPublier: "Envoyer à chaque apprenant son rang (général et par formation), calculé sur les moyennes actuelles. À refaire après chaque nouvelle série de notes.",
  bulImprimer: "Imprimer le bulletin ou l'enregistrer en PDF.",
  activiteForm: "Programmer une activité de la communauté dans le calendrier, ou modifier celle-ci.", activiteDel: "Supprimer cette activité du calendrier.",
  aideForm: "Envoyer une question à votre formateur ou aux tuteurs de votre spécialité : ils sont notifiés.", aideRepondre: "Répondre par écrit à cette demande : l'apprenant est notifié.", aideResolue: "Marquer la demande comme résolue.",
  annonceForm: "Rédiger une annonce pour tous les apprenants ou pour une formation.", appExport: "Télécharger la liste des apprenants en fichier CSV (Excel, Google Sheets).",
  appForm: "Inscrire un étudiant de la liste CVPB Manager à l'Académie, ou modifier son inscription.", appLot: "Inscrire plusieurs étudiants d'un niveau en une fois.",
  appel: "Faire l'appel de cette séance : présent, retard, absent justifié ou non.", appelVoir: "Voir l'appel déjà enregistré pour cette séance.",
  assExport: "Télécharger les taux d'assiduité en fichier CSV.", assRelance: "Préparer un message de relance pour les apprenants sous le seuil d'assiduité.",
  compNoter: "Noter votre compréhension de la séance de 0 à 10.", demoReset: "Réinitialiser les données de démonstration.",
  edLoad: "Charger une collection de données pour la corriger.", edOpen: "Ouvrir ce document pour le modifier.",
  exoDel: "Supprimer cet exercice et ses notes.", exoForm: "Créer un exercice ou un devoir noté, ou le modifier.",
  fiche: "Ouvrir la fiche complète de l'apprenant : résultats, assiduité, paiements et discipline.",
  formationDel: "Supprimer cette formation.", formationForm: "Créer une formation ou modifier celle-ci : formateur, horaires, niveau.", formationVoir: "Voir le détail de la formation et ses apprenants.",
  goNotif: "Ouvrir vos notifications.", infoDel: "Supprimer cette information.", infoForm: "Publier une information officielle pour la communauté.",
  nAllRead: "Marquer toutes les notifications comme lues.", notesForm: "Saisir les notes de cet exercice.", notesVoir: "Voir les notes de cet exercice.",
  paramForm: "Modifier les réglages de l'Académie.", payExport: "Télécharger la situation financière en fichier CSV.", payRelance: "Préparer une relance de paiement pour cet apprenant.", payRelanceAll: "Préparer les relances de tous les apprenants qui ont un reste à payer.",
  quizClose: "Fermer cette évaluation : plus personne ne peut la passer.", quizCopie: "Voir et corriger la copie de cet apprenant.", quizCorr: "Corriger les réponses rédigées.", quizDel: "Supprimer cette évaluation.", quizEdit: "Créer ou modifier une évaluation en ligne.",
  quizMaCopie: "Revoir votre copie corrigée.", quizPasser: "Commencer l'évaluation : le chrono démarre et ne s'arrête plus.", quizPub: "Publier l'évaluation : les apprenants concernés peuvent la passer.", quizRes: "Voir les résultats de l'évaluation.",
  sanctionForm: "Enregistrer un avertissement ou une sanction, avec son motif.", sanctionLever: "Lever cette sanction.", seanceForm: "Programmer une séance de formation, ou la modifier.",
  tshirtTaille: "Choisir la taille de votre T-shirt CVPB.", valNon: "Refuser cette séance : elle ne sera pas annoncée.", valOk: "Valider cette séance : elle est annoncée aux étudiants concernés.",
  chercher: "Rechercher une formation, une rubrique ou un apprenant (Ctrl + K sur ordinateur).", profil: "Ouvrir votre profil et personnaliser votre avatar.",
  avSave: "Enregistrer l'avatar choisi : il apparaît partout dans l'Académie.", avPal: "Choisir la couleur de votre avatar.", avSym: "Choisir le symbole de votre avatar.",
  interfaces: "Passer à CVPB Manager ou, pour le Président, voir l'interface d'un autre rôle en lecture seule.", visite: "Lancer cette visite guidée.", sortir: "Fermer votre session sur cet appareil.",
  quitterApercu: "Quitter l'aperçu et revenir à votre vue."
};
const AIDE_LIB = [
  [/^tout voir|^voir tout/, "Afficher la liste complète."], [/^exporter|csv/, "Télécharger ce tableau en fichier CSV, à ouvrir dans Excel ou Google Sheets."], [/^(annuler|fermer|retour)$/, "Fermer sans rien enregistrer."],
  [/^enregistrer/, "Enregistrer ce que vous venez de saisir."], [/^(modifier|éditer)/, "Ouvrir le formulaire pour corriger cet élément."], [/^supprimer/, "Supprimer cet élément, après confirmation."],
  [/^valider/, "Valider : l'élément passe à l'étape suivante."], [/^(voir|ouvrir|détail)/, "Ouvrir le détail."], [/^(\+|ajouter|nouveau|nouvelle|inscrire|créer)/, "Créer un nouvel élément dans cette rubrique."],
  [/^(à venir|passées?|toutes?|tous|en cours|terminées?|non lues|lues)/, "Filtrer la liste affichée."], [/whatsapp|relancer|relance/, "Préparer un message de relance."], [/imprimer|pdf/, "Imprimer ou enregistrer en PDF."]
];
const libelleDe = el => (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim();
function expliquer(el) {
  const a = el.dataset.act; if (a && AIDE_ACT[a]) return AIDE_ACT[a];
  if (el.matches('[data-theme]')) return "Basculer entre le mode sombre et le mode clair.";
  if (el.matches('.tabs button')) return '';
  const n = lower(libelleDe(el)), r = AIDE_LIB.find(([re]) => re.test(n)); return r ? r[1] : (el.title || '');
}
const visibleV = el => { if (!el || !el.isConnected) return false; const r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return false; const s = getComputedStyle(el); return s.visibility !== 'hidden' && s.display !== 'none' && s.opacity !== '0'; };
const premierV = sel => [...document.querySelectorAll(sel)].find(visibleV) || null;
function etapesGenerales() {
  const E = [], add = (sel, k, t, x) => { if (premierV(sel)) E.push({ sel, k, t, x }); };
  E.push({ k: 'Bienvenue', t: 'Bienvenue dans CVPB Académie', x: "Cette visite vous montre comment l'application est organisée. Avancez avec « Suivant » ou les flèches ; « Échap » ferme la visite." });
  add('#nav', 'Navigation', 'Le menu', "Toutes vos rubriques, rangées par thème. Vous ne voyez que celles de votre rôle.");
  add('#bottom', 'Navigation', 'La barre du bas', "Vos écrans principaux, le bouton + au centre et le Menu complet, qui s'ouvre en panneau flottant.");
  add('#bFab', 'Actions', 'Le bouton +', "Un menu volant avec les actions les plus utiles de votre rôle.");
  add('#fabDesk', 'Actions', 'Actions rapides', "Un menu volant avec les actions les plus utiles de votre rôle.");
  add('.ask', 'Accueil', 'Recherche', AIDE_ACT.chercher);
  add('.rings', 'Accueil', 'Ma progression', "Vos chiffres clés en anneaux : plus l'anneau est rempli, mieux c'est. Touchez un anneau pour le détail.");
  add('#btnAide', 'En-tête', 'Visite guidée', "Revenez ici quand vous voulez : « Expliquer cet écran » décrit chaque bouton de l'écran affiché.");
  add('#btnBell', 'En-tête', 'Notifications', "Les nouveautés qui vous concernent : séances, notes, paiements, annonces.");
  add('#top [data-theme]', 'En-tête', 'Thème', "Basculer entre le mode sombre et le mode clair.");
  add('#topAv', 'En-tête', 'Votre avatar', "Ouvre votre profil : vous pouvez y choisir la couleur et le symbole de votre avatar.");
  E.push({ k: 'Fin', t: 'À vous de jouer', x: "Sur chaque écran, touchez « ? » puis « Expliquer cet écran » pour connaître le rôle de chaque bouton." });
  return E;
}
function etapesEcran() {
  const p = S.page, [t, x] = AIDE_ECRANS[p] || [PAGE_META[p]?.[0] || 'Cet écran', ''];
  const v = $('#view'), E = [{ k: 'Cet écran', t, x: x || 'Voici les éléments de cet écran.' }], vus = new Set();
  const bloc = (sel, k, tt, xx) => { if ([...v.querySelectorAll(sel)].some(visibleV)) E.push({ sel: '#view ' + sel, k, t: tt, x: xx }); };
  bloc('.rings', 'Repère', 'Progression', "Vos chiffres clés en anneaux.");
  const tb = [...v.querySelectorAll('.tabs')].find(visibleV);
  if (tb) E.push({ sel: '#view .tabs', k: 'Onglets', t: 'Onglets', x: `Passez d'une vue à l'autre : ${[...tb.querySelectorAll('button')].map(libelleDe).join(', ')}.` });
  bloc('.toolbar .search, .toolbar select', 'Repère', 'Recherche et filtres', "Réduire la liste par nom, niveau, formation ou statut.");
  const B = [...v.querySelectorAll('button, a.btn, a.qa-i, a.tile')].filter(b => visibleV(b) && libelleDe(b) && !b.closest('.tabs,.av-grid,.pal-row'));
  B.forEach(b => {
    const lab = libelleDe(b); let ex = expliquer(b);
    if (!ex && b.matches('a.qa-i,a.tile')) ex = `Ouvrir « ${lab} ».`;
    if (!ex) { (window.__sansAide ||= new Set()).add(p + ' : ' + lab); return; }
    const ligne = !!b.dataset.id || b.matches('a.tile,a.qa-i'), cle = (ligne ? (b.dataset.act || 'lien') : lab.toLowerCase()) + '|' + ex;
    if (vus.has(cle)) return; vus.add(cle);
    const i = B.filter(o => libelleDe(o) === lab).indexOf(b);
    E.push({ bouton: { lab, i }, k: 'Bouton', t: b.matches('a.tile,a.qa-i') && ligne ? 'Raccourcis' : lab.length > 48 ? lab.slice(0, 46) + '…' : lab, x: b.matches('a.tile,a.qa-i') ? 'Chaque raccourci ouvre la rubrique correspondante.' : ex });
  });
  if (E.length === 1) E[0].x += " Il n'y a pas de bouton d'action sur cet écran pour votre rôle.";
  if (S.apercu) E.push({ k: 'Aperçu', t: 'Lecture seule', x: "Vous êtes en aperçu : vous pouvez tout regarder, mais rien n'est enregistré. « Quitter l'aperçu » vous ramène à votre vue." });
  return E;
}
function menuVisite() {
  const nom = (AIDE_ECRANS[S.page] || [PAGE_META[S.page]?.[0] || 'cet écran'])[0];
  const m = openModal({ title: 'Visite guidée', noFooter: true, body: `<p class="small muted">Choisissez ce que vous voulez découvrir. Rien n'est modifié pendant la visite.</p>
    <div class="sheet-grid"><button type="button" class="ifc" id="viEc"><span class="ifc-ic" style="--c:#7db3ff">${AIDE_IC}</span><span><b>Expliquer cet écran</b><small>${esc(nom)} : le rôle de chaque bouton</small></span></button>
    <button type="button" class="ifc" id="viGen"><span class="ifc-ic">${IC.home}</span><span><b>Découvrir l'application</b><small>Navigation, menus, recherche, profil</small></span></button></div>` });
  m.querySelector('#viEc').onclick = () => { closeModal(); setTimeout(() => Visite.lancer(etapesEcran()), 120); };
  m.querySelector('#viGen').onclick = () => { closeModal(); setTimeout(() => Visite.lancer(etapesGenerales()), 120); };
}
const Visite = {
  ouvert: false,
  lancer(E) {
    if (!E.length) return; this.fermer(true); fermerActions(); toggleSide(false);
    this.E = E; this.i = 0; this.ouvert = true; window.__visite = true; this.retour = document.activeElement;
    const g = document.createElement('div'); g.id = 'visite';
    g.innerHTML = `<div class="vs-bloc"></div><div class="vs-trou" hidden></div><div class="vs-carte" role="dialog" aria-modal="true" aria-labelledby="vsT" aria-describedby="vsX"><div aria-live="polite"><div class="vs-k" id="vsK"></div><h2 id="vsT"></h2><p id="vsX"></p></div><div class="vs-barre"><i id="vsP"></i></div><div class="vs-nav"><button type="button" class="btn btn-o btn-s" data-v="x">Quitter</button><span></span><button type="button" class="btn btn-o btn-s" data-v="-1">Précédent</button><button type="button" class="btn btn-p btn-s" data-v="1">Suivant</button></div></div>`;
    document.body.appendChild(g); this.g = g;
    g.querySelectorAll('[data-v]').forEach(b => b.onclick = () => b.dataset.v === 'x' ? this.fermer() : this.aller(+b.dataset.v));
    this.kb = e => { if (!this.ouvert) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); this.fermer(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); this.aller(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); this.aller(-1); }
      else if (e.key === 'Tab') { const F = [...g.querySelectorAll('button:not([disabled])')], a = F.indexOf(document.activeElement); e.preventDefault(); e.stopPropagation(); F[(a + (e.shiftKey ? -1 : 1) + F.length) % F.length].focus(); } };
    document.addEventListener('keydown', this.kb, true);
    this.rs = () => { if (this.rsT) return; this.rsT = requestAnimationFrame(() => { this.rsT = 0; this.placer(); }); }; addEventListener('resize', this.rs); addEventListener('scroll', this.rs, true);
    this.afficher();
  },
  cible(s) {
    if (s.sel) return premierV(s.sel);
    if (s.bouton) { const L = [...$('#view').querySelectorAll('button, a.btn, a.qa-i, a.tile')].filter(b => visibleV(b) && libelleDe(b) === s.bouton.lab); return L[s.bouton.i] || L[0] || null; }
    return null;
  },
  aller(d) { const n = this.i + d; if (n < 0) return; if (n >= this.E.length) return this.fermer(); this.i = n; this.afficher(); },
  afficher() {
    const s = this.E[this.i], g = this.g, n = this.E.length;
    g.querySelector('#vsK').textContent = `${s.k} · ${this.i + 1}/${n}`; g.querySelector('#vsT').textContent = s.t; g.querySelector('#vsX').textContent = s.x;
    g.querySelector('#vsP').style.transform = `scaleX(${(this.i + 1) / n})`;
    g.querySelector('[data-v="-1"]').disabled = this.i === 0; g.querySelector('[data-v="1"]').textContent = this.i === n - 1 ? 'Terminer' : 'Suivant';
    const el = this.cible(s);
    if (el) { const r = el.getBoundingClientRect(), doux = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', fixe = el.closest('#top,#bottom,#side') || el.id === 'fabDesk';
      if (!fixe && (r.top < 80 || r.bottom > innerHeight - 110)) { if (r.height < innerHeight * .55) el.scrollIntoView({ block: 'center', behavior: doux }); else scrollBy({ top: r.top - 90, behavior: doux }); setTimeout(() => this.placer(), 420); } }
    this.placer(); g.querySelector('[data-v="1"]').focus({ preventScroll: true });
  },
  placer() {
    if (!this.ouvert) return;
    const s = this.E[this.i], el = this.cible(s), trou = this.g.querySelector('.vs-trou'), c = this.g.querySelector('.vs-carte'), m = 10;
    if (!el) { trou.hidden = true; c.classList.add('centre'); c.style.left = c.style.top = ''; return; }
    c.classList.remove('centre');
    const b = el.getBoundingClientRect(), cw = c.offsetWidth, ch = c.offsetHeight, hd = $('#top'), bn = $('#bottom');
    const haut = el.closest('#top') ? 0 : hd.getBoundingClientRect().bottom, bas = el.closest('#bottom') || !bn.offsetHeight ? innerHeight : bn.getBoundingClientRect().top;
    const r = { left: b.left, width: b.width, top: Math.max(b.top, haut), bottom: Math.min(b.bottom, bas) }; r.height = Math.max(0, r.bottom - r.top);
    trou.hidden = r.height < 12;
    Object.assign(trou.style, { left: (r.left - 6) + 'px', top: (r.top - 6) + 'px', width: (r.width + 12) + 'px', height: (r.height + 12) + 'px' });
    let top = r.bottom + 14; if (top + ch > innerHeight - m) top = r.top - ch - 14;
    if (top < m || top + ch > innerHeight - m) top = innerHeight - ch - m - (innerWidth < 861 ? 96 : 0);
    top = Math.max(m, Math.min(innerHeight - ch - m, top));
    c.style.left = Math.max(m, Math.min(innerWidth - cw - m, r.left + r.width / 2 - cw / 2)) + 'px'; c.style.top = top + 'px';
  },
  fermer(silence) {
    if (!this.g) return; this.g.remove(); this.g = null; this.ouvert = false; window.__visite = false;
    document.removeEventListener('keydown', this.kb, true); removeEventListener('resize', this.rs); removeEventListener('scroll', this.rs, true);
    try { localStorage.setItem('cvpb-visite-aca', '1'); } catch { }
    if (!silence) { const r = this.retour; if (r && r.isConnected) r.focus({ preventScroll: true }); else $('#btnAide')?.focus({ preventScroll: true }); }
  }
};
window.addEventListener('hashchange', () => { if (Visite.ouvert) Visite.fermer(true); });
function inviterVisite() {
  try { if (localStorage.getItem('cvpb-visite-aca') || S.apercu || $('#visiteInvite') || inviterVisite.fait) return; } catch { return; }
  inviterVisite.fait = true;
  setTimeout(() => {
    if (!S.user || Visite.ouvert || !$('#modal').classList.contains('hidden')) return;
    const d = document.createElement('div'); d.id = 'visiteInvite'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Visite guidée');
    d.innerHTML = `<span class="ifc-ic" style="--c:#7db3ff">${AIDE_IC}</span><span><b>Nouveau : la visite guidée</b><small>Une minute pour découvrir l'application et le rôle de chaque bouton.</small></span><span class="row"><button type="button" class="btn btn-p btn-s" id="viOui">Commencer</button><button type="button" class="btn btn-o btn-s" id="viNon">Plus tard</button></span>`;
    document.body.appendChild(d);
    const fin = () => { d.remove(); try { localStorage.setItem('cvpb-visite-aca', '1'); } catch { } };
    $('#viOui').onclick = () => { fin(); Visite.lancer(etapesGenerales()); }; $('#viNon').onclick = fin;
    setTimeout(() => d.isConnected && fin(), 20000); window.addEventListener('hashchange', () => d.isConnected && fin(), { once: true });
  }, Math.max(1800, (window.__splashMin || 0) - Date.now() + 1200));
}
function finSplash() { const sp = $('#splash'); if (!sp) return; setTimeout(() => { sp.classList.add('out'); setTimeout(() => sp.remove(), 650); }, Math.max(0, (window.__splashMin || 0) - Date.now())); }


// ---------- ACCUEIL ----------
PAGES.home = D => { const premier = !S.homeVu; S.homeVu = true; return `<div class="fx${premier ? ' anime' : ''}">${isStudent() ? homeStudent(D) : homeStaff(D)}</div>`; };

function upcoming(D, fids) {
  const t = TODAY();
  const s = D.seances.filter(x => x.date >= t && x.statut !== 'Annulée' && (!fids || fids.includes(x.formationId))).map(x => ({ date: x.date, heure: x.heure, titre: x.theme || 'Séance', sous: fName(D, x.formationId), type: 'Séance' }));
  const a = D.activites.filter(x => x.date >= t).map(x => ({ date: x.date, heure: x.heure, titre: x.titre, sous: x.lieu || x.type, type: x.type || 'Activité' }));
  return [...s, ...a].sort((x, y) => (x.date + (x.heure || '')).localeCompare(y.date + (y.heure || '')));
}
const evItem = e => { const d = toD(e.date); return `<div class="list-i"><div class="date-box"><b>${d.getDate()}</b><small>${d.toLocaleDateString('fr-FR', { month: 'short' })}</small></div><div style="flex:1;min-width:0"><div class="t">${esc(e.titre)}</div><div class="small muted">${esc(e.sous || '')}${e.heure ? ' · ' + esc(e.heure) : ''}</div></div><span class="b ${e.type === 'Séance' ? 'b-p' : 'b-v'}">${esc(e.type)}</span></div>`; };
const notifItem = n => { const c = NOTIF_CAT[n.cat] || NOTIF_CAT.annonce; return `<div class="list-i ${isRead(n) ? '' : 'unread'}"><div class="ic ${c[2]}" style="background:var(--${c[2] === 'v2' ? 'vert' : c[2] === 'v4' ? 'rouge' : c[2] === 'v3' ? 'orange' : c[2] === 'v5' ? 'bleu' : 'violet'}-l)">${c[1]}</div><div style="flex:1;min-width:0"><div class="t">${esc(n.titre)}</div><div class="small" style="color:var(--ink-2)">${esc(n.message)}</div><div class="small muted">${c[0]} · ${fDT(n.date)}</div></div>${isRead(n) ? '' : '<span class="b b-p">Nouveau</span>'}</div>`; };

// ---------- Composants visuels de l'accueil ----------
const ARROW_DN = I('<path d="M12 5v14M19 12l-7 7-7-7"/>'), ARROW_UP = I('<path d="M12 19V5M5 12l7-7 7 7"/>');
const TILE_COLORS = [['#FDECEC', '#D93838'], ['#FFF4DC', '#D08A00'], ['#E6F4EA', '#07792B'], ['#E2F6F8', '#0F8F9C'], ['#F1ECFB', '#6D28D9'], ['#E8F0FB', '#1565C0'], ['#FCE9F4', '#C2367F'], ['#EDE7F6', '#3C1776']];
ACT.goNotif = () => go('notifications');
// ---------- Mode clair / sombre ----------
const MOON = I('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'), SUN = I('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>');
function paintTheme() {
  const dark = document.body.classList.contains('dark');
  document.querySelectorAll('.theme-btn[data-theme]').forEach(b => { b.innerHTML = dark ? SUN : MOON; b.title = dark ? 'Passer en mode clair' : 'Passer en mode sombre'; });
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = dark ? '#0B0A0E' : '#f2f5f1';
}
document.addEventListener('click', e => { if (!e.target.closest('[data-theme]')) return; const dark = document.body.classList.toggle('dark'); try { localStorage.setItem('cvpba_theme2', dark ? 'dark' : 'light'); } catch { } paintTheme(); });
function barChart(title, pill, labels, series) {
  if (!labels.length) return '';
  const max = Math.max(1, ...series.flatMap(s => s.values));
  return `<div class="card chart"><div class="card-h"><h3>${title}</h3><span class="pill">${pill}</span></div><div class="card-b"><div class="bars">${labels.map((l, i) => `<div class="bcol"><div class="bstack">${series.map((s, k) => `<i class="s${k + 1}" style="height:${Math.round(s.values[i] / max * 100)}%" title="${esc(s.name)} : ${s.values[i]}"></i>`).join('')}</div><small>${esc(l)}</small></div>`).join('')}</div><div class="legend">${series.map((s, k) => `<span><i class="s${k + 1}"></i>${esc(s.name)}</span>`).join('')}</div></div></div>`;
}
const shortDate = d => toD(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' }).replace('.', '');
function presChart(D, fids) {
  const dates = [...new Set(D.seances.filter(s => s.statut === 'Tenue' && (!fids || fids.includes(s.formationId))).map(s => s.date))].sort().slice(-6);
  const ids = d => new Set(D.seances.filter(s => s.date === d && s.statut === 'Tenue' && (!fids || fids.includes(s.formationId))).map(s => s.id));
  const P = dates.map(d => { const x = ids(d); return D.presences.filter(p => x.has(p.seanceId) && (p.statut === 'P' || p.statut === 'R')).length; });
  const A = dates.map(d => { const x = ids(d); return D.presences.filter(p => x.has(p.seanceId) && p.statut === 'A').length; });
  return barChart('Assiduité', '6 dernières séances', dates.map(shortDate), [{ name: 'Présents', values: P }, { name: 'Absents', values: A }]);
}
const promoFormation = (D, f, email) => { const p = presStats(D, email, f.id), m = moyenne(D, email, f.id); return `<a class="promo" href="#/mesformations"><h4>${esc(f.titre)}</h4><p>${esc(f.formateurNom || '')} · ${esc(f.jour || '')} ${esc(f.heure || '')}</p><div class="pm"><div><b>${p.taux == null ? '—' : p.taux + ' %'}</b><small>Assiduité</small></div><div><b>${m == null ? '—' : m.toFixed(2)}</b><small>Moyenne /20</small></div><div><b>${p.P + p.R}/${p.total}</b><small>Séances</small></div></div></a>`; };

// ---------- v27 · Accueil apprenant : scène 3D, carrousel, photos ----------
const ARR_R = I('<path d="M5 12h14M13 6l6 6-6 6"/>'), ARR_L = I('<path d="M19 12H5M11 6l-6 6 6 6"/>');
const PHOTOS = {
  fond: ['img/p1.jpg', 'Deux étudiantes de la CVPB Académie travaillent ensemble devant un ordinateur portable.'],
  classe: ['img/p2.jpg', 'Séance de formation en présentiel : un formateur et des apprenants dans une salle de classe.'],
  web: ['img/p3.jpg', 'Trois apprenants programment ensemble sur leurs ordinateurs portables.'],
  design: ['img/p4.jpg', 'Une séance de design graphique : des apprenants travaillent sur Canva.'],
  aide: ['img/p5.jpg', 'Un formateur aide une apprenante pendant une séance pratique.']
};
const photo = (k, cls = '') => `<img src="${PHOTOS[k][0]}" alt="${esc(PHOTOS[k][1])}" loading="lazy" decoding="async" ${cls}>`;
const SC3 = `<div class="sc3" aria-hidden="true">
  <div class="stk"><i class="sl" style="--z:0;--c:#820B89"></i><i class="sl" style="--z:34;--c:#30A346"></i><i class="sl" style="--z:68;--c:#C02F73"></i><i class="sl" style="--z:102;--c:#0B7C8A"></i></div>
  ${[['--s:46px;--x:6%;--y:14%;--c:#8A5A00;--d:18s'], ['--s:34px;--x:78%;--y:6%;--c:#820B89;--d:13s'], ['--s:38px;--x:12%;--y:70%;--c:#30A346;--d:20s']].map(([st]) => `<div class="cb" style="${st}"><b class="fa"></b><b class="fb"></b><b class="fr"></b><b class="fl"></b><b class="ft"></b><b class="fm"></b></div>`).join('')}
</div>`;
function hero3d(a, ps) {
  const prenom = String(a.prenoms || '').trim().split(/\s+/)[0] || '';
  return hero3dX({ prenom, titre: 'Apprenez le numérique, en direct.', lead: 'Séances Meet et présentiel pour les étudiants de Port-Bouët.', cta: ['Rejoindre la prochaine séance', '#/messeances'], cta2: ['Voir le calendrier', '#/calendrier'],
    chips: ps ? [[ps.taux == null ? '—' : ps.taux + ' %', 'd\'assiduité'], [`${ps.P + ps.R}/${ps.total}`, 'séances suivies']] : null });
}
// v31 · accueil « jeune informaticien » : invite de commande, carrousel qui défile seul (plus un par chiffre clé)
const devSlug = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
function hero3dX({ prenom, titre, lead, cta, cta2, chips }) {
  const sl = [{ k: '// bienvenue', big: esc(titre), sub: esc(lead), cta }];
  (chips || []).slice(0, 3).forEach(c => sl.push({ k: '// chiffre clé', big: c[0], sub: esc(c[1]), cta: cta2 || cta }));
  const n = sl.length, cmd = 'bonjour' + (prenom ? '_' + devSlug(prenom) : '');
  const sli = sl.map((s, i) => `<div class="dv-s"><div class="dv-k">${s.k}</div><div class="dv-big">${s.big}</div><div class="dv-sub">${s.sub}</div><a class="btn btn-p bt-anim" href="${s.cta[1]}" ${i ? 'tabindex="-1"' : ''}>${esc(s.cta[0])} ${ARR_R}</a></div>`).join('');
  return `<section class="dv" aria-label="Accueil"><header class="dv-p"><div class="dv-path">~/cvpb-academie/accueil</div><h1><span class="dv-d">$</span> <span class="dv-ty" style="--ch:${cmd.length}">${esc(cmd)}</span><i class="dv-cur"></i></h1></header>
    <div class="dv-vp" role="group" aria-roledescription="carrousel" aria-label="À la une"><div class="dv-tr dv-n${n}">${sli}</div></div>
    ${n > 1 ? `<div class="dv-dots" aria-hidden="true">${sl.map((_, i) => `<i class="dv-n${n}" style="animation-delay:${i * 3.5}s"></i>`).join('')}</div>` : ''}</section>`;
}
// v31 · menu en carrousel : cartes à faire glisser (défilement tactile natif)
function carrousel(pages, titre) {
  const it = pages.map(p => `<a class="dvm-c" href="#/${p}" style="--c:${PCOL[p] || '#9cf06a'}"><span class="dvm-i">${PAGE_META[p][1]}</span><b>${esc(PAGE_META[p][0])}</b></a>`).join('');
  return `<div class="sec-h"><h3>${esc(titre)}</h3><span class="dv-hint">// faites glisser</span></div><div class="dvm" role="group" aria-roledescription="carrousel" aria-label="${esc(titre)}" tabindex="0">${it}</div>`;
}
const bandeCertif = () => `<section class="cband"><div class="cband-t"><h3>Votre certificat se construit séance après séance.</h3><p>Il est délivré selon votre assiduité et votre moyenne. Voyez où vous en êtes, formation par formation.</p><a class="btn btn-o bt-anim" href="#/messeances">Voir mes conditions ${ARR_R}</a></div></section>`;

// v35 · composants « fintech » de l'accueil
const ring = (p, c) => `<svg viewBox="0 0 36 36" aria-hidden="true"><circle class="tr" cx="18" cy="18" r="15.5" fill="none" stroke-width="3.2"/><circle class="pr" cx="18" cy="18" r="15.5" fill="none" stroke-width="3.2" stroke-linecap="round" stroke="${c}" stroke-dasharray="${(Math.max(0, Math.min(100, p)) * 97.4 / 100).toFixed(1)} 97.4"/></svg>`;
function bandeSemaine(evs) {
  const t = new Date(), lun = new Date(t); lun.setDate(t.getDate() - ((t.getDay() + 6) % 7));
  const J = ['LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM', 'DIM'], pris = {}; evs.forEach(e => { pris[e.date] = (pris[e.date] || 0) + 1; });
  const cells = J.map((l, i) => { const d = new Date(lun); d.setDate(lun.getDate() + i); const k = ymd(d), n = pris[k] || 0, auj = k === TODAY(); return `<a class="wk-d${auj ? ' now' : ''}${n ? ' has' : ''}" href="#/calendrier" aria-label="${esc(d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }))}${n ? ', ' + n + ' événement(s)' : ''}"><small>${l}</small><b>${d.getDate()}</b>${n ? '<i></i>' : ''}</a>`; }).join('');
  return `<div class="wk" role="group" aria-label="Semaine en cours">${cells}</div>`;
}
function homeStudent(D) {
  const me = S.user.email, a = D.apprenants[0];
  if (!a) return `<div class="alert warn">${IC.alert}<div>Votre dossier d'apprenant est introuvable. Contactez le Responsable Formation.</div></div>`;
  const st = D.settings, ps = presStats(D, me), moy = moyenne(D, me), fin = finance(D, me);
  const sancA = D.sanctions.filter(s => s.statut === 'Active');
  const fs = D.formations.filter(f => (a.formations || []).includes(f.id));
  const alerts = [];
  const echA = echAlerte(echeancier(D, fin));
  if (echA) alerts.push(`<div class="alert ${echA.niv}">${echA.niv === 'info' ? IC.info : IC.money}<div><b>${esc(echA.titre)}.</b> ${esc(echA.msg)} <a href="#/mespaiements">Mon échéancier</a></div></div>`);
  else if (fin.reste > 0) alerts.push(`<div class="alert warn">${IC.money}<div><b>Reste à payer : ${money(fin.reste)}.</b> ${fin.teeOk ? '' : 'Votre T-shirt n\'est pas encore soldé. '}Rapprochez-vous de la Responsable des encaissements.</div></div>`);
  if (fin.teeOk && !D.tshirt?.taille) alerts.push(`<div class="alert info">${IC.info}<div><b>👕 Votre T-shirt est payé : choisissez votre taille.</b> <a href="#/mespaiements">Choisir ma taille</a></div></div>`);
  if (ps.taux != null && ps.taux < st.seuilAssiduite) alerts.push(`<div class="alert bad">${IC.alert}<div><b>Assiduité insuffisante (${ps.taux} %).</b> Le minimum attendu est de ${st.seuilAssiduite} %.</div></div>`);
  if (sancA.length) alerts.push(`<div class="alert bad">${IC.gavel}<div><b>${sancA.length} sanction(s) en cours.</b> <a href="#/discipline">Voir la rubrique Discipline</a></div></div>`);
  const ex = D.exercices.filter(e => (a.formations || []).includes(e.formationId)).sort((x, y) => (x.date || '').localeCompare(y.date || '')).map(e => ({ e, n: D.notes.find(n => n.exerciceId === e.id && n.note !== '' && n.note != null) })).filter(x => x.n).slice(-7);
  const evs = upcoming(D, a.formations || []), nxt = evs[0], prenom = (S.user.nom || me).split(/\s+/).filter(x => x.length > 1).slice(-1)[0] || '';
  const sean = ps.total ? Math.round((ps.P + ps.R) / ps.total * 100) : 0;
  const ops = [
    ...(D.encaissements || []).map(e => ({ d: e.date || '', ic: IC.money, t: e.nature || 'Paiement', s: 'Paiement enregistré', r: '+ ' + money(e.montant), c: 'ok', href: 'mespaiements' })),
    ...(D.billets || []).filter(b => !b.annule).map(b => ({ d: b.creeLe || '9999', ic: IC.star, t: 'Billet ' + (b.num || ''), s: bilStatut(b), r: b.gratuit ? 'Gratuit' : money(b.montantDu), c: bilStatut(b) === 'Payé' || b.gratuit ? 'ok' : 'warn', href: 'mesbillets' })),
    ...ex.slice(-3).map(x => ({ d: x.e.date || '', ic: IC.check, t: x.e.titre || 'Exercice', s: fName(D, x.e.formationId), r: (+x.n.note) + '/' + (x.e.bareme || 20), c: 'ok', href: 'mesnotes' }))
  ].sort((x, y) => String(y.d).localeCompare(String(x.d))).slice(0, 5);
  return `<section class="fh" aria-label="Ma progression">
    <div class="fh-top"><span class="fh-k">// ma progression</span><a class="fh-eye" href="#/bulletin" aria-label="Voir mon bulletin">${OEIL}</a></div>
    <div class="fh-big"><b data-n>${ps.taux == null ? '—' : ps.taux}</b><small>${ps.taux == null ? '' : '%'}</small><span class="fh-sub">assiduité</span></div>
    <div class="fh-chips"><span class="fh-chip">${moy == null ? 'Moyenne —' : 'Moyenne ' + moy.toFixed(1) + '/20'}</span><span class="fh-chip">${ps.P + ps.R}/${ps.total} séances</span></div>
    <nav class="fh-act" aria-label="Accès rapides">${[['messeances', 'Séances', IC.cal], ['mesquiz', 'Quiz', IC.check], ['mesnotes', 'Notes', IC.star], ['mesbillets', 'Billets', IC.money]].map(([k, l, ic]) => `<a href="#/${k}"><i>${ic}</i><span>${l}</span></a>`).join('')}</nav>
  </section>
  ${alerts.join('')}
  <div class="sec-h"><h3>Cette semaine</h3><a href="#/calendrier">Calendrier</a></div>
  ${bandeSemaine(evs)}
  <div class="duo">
    <a class="goal" href="#/messeances" aria-label="Séances suivies"><span class="goal-k">Objectifs</span><div class="goal-ring">${ring(sean, '#9CF06A')}<b>${sean}<small>%</small></b></div><span class="goal-s">${ps.P + ps.R} séances sur ${ps.total}</span></a>
    <a class="next" href="${nxt ? '#/calendrier' : '#/mesformations'}"><span class="goal-k">Prochaine séance</span>${nxt ? `<b class="next-d">${esc(toD(nxt.date).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }))}</b><span class="next-t">${esc(nxt.titre)}</span><span class="next-s">${esc(nxt.sous || '')}${nxt.heure ? ' · ' + esc(nxt.heure) : ''}</span>` : '<span class="next-t">Rien de programmé</span>'}<i class="next-go">${ARR_R}</i></a>
  </div>
  <div class="sec-h"><h3>Dernières opérations</h3><a href="#/mespaiements">Tout voir</a></div>
  <div class="card ops">${ops.map(o => `<a class="op" href="#/${o.href}"><i class="op-i">${o.ic}</i><span class="op-t"><b>${esc(o.t)}</b><small>${esc(o.s)}</small></span><span class="op-r ${o.c}">${esc(o.r)}</span></a>`).join('') || empty('Aucune opération pour le moment.', IC.money)}</div>
  ${carrousel(['messeances', 'mesformations', 'mesquiz', 'mesnotes', 'bulletin', 'mespaiements', 'mesbillets', 'informations', 'discipline', 'calendrier', 'notifications'], 'Votre espace')}
  ${statPair(['Total versé', money(fin.total)], ['Reste à payer', money(fin.reste)])}
  <div class="sec-h"><h3>Mes formations</h3><a href="#/mesformations">Voir tout</a></div>
  ${fs.length ? `<div class="promos">${fs.map(f => promoFormation(D, f, me)).join('')}</div>` : `<div class="card">${empty('Vous n\'êtes inscrit à aucune formation.', IC.book)}</div>`}
  ${bandeCertif()}
  <div class="home-grid">
    ${barChart('Mes notes', 'Derniers exercices', ex.map((x, i) => 'Ex ' + (i + 1)), [{ name: 'Note sur 20', values: ex.map(x => Math.round(+x.n.note / (+x.e.bareme || 20) * 20 * 10) / 10) }]) || `<div class="card"><div class="card-h"><h3>Mes notes</h3></div>${empty('Aucune note pour le moment.', IC.star)}</div>`}
    <div class="card"><div class="card-h"><h3>Prochaines séances</h3></div>${upcoming(D, a.formations || []).slice(0, 5).map(evItem).join('') || empty('Rien de programmé pour le moment.', IC.cal)}</div>
  </div>
  <div class="card" style="margin-top:16px"><div class="card-h"><h3>Dernières notifications</h3><a class="btn btn-o btn-s" href="#/notifications">Tout voir</a></div>${D.notifications.slice(0, 4).map(notifItem).join('') || empty('Aucune notification.', IC.bell)}</div>`;
}

function alertRows(D) {
  const st = D.settings, rows = [];
  D.apprenants.filter(a => a.surListe && a.statut !== 'Abandon').forEach(a => {
    const p = presStats(D, a.id), m = moyenne(D, a.id), why = [];
    if (p.taux != null && p.taux < st.seuilAssiduite) why.push(`<span class="b b-r">Assiduité ${p.taux} %</span>`);
    if (m != null && m < st.noteMin) why.push(`<span class="b b-o">Moyenne ${m.toFixed(2)}</span>`);
    if (seesFinance()) { const f = finance(D, a.id); if (f.reste > 0) why.push(`<span class="b b-b">Reste ${money(f.reste)}</span>`); }
    if (D.sanctions.some(s => s.email === a.id && s.statut === 'Active')) why.push('<span class="b b-r">Sanction</span>');
    if (why.length) rows.push({ a, why });
  });
  return rows;
}

function homeStaff(D) {
  const st = D.settings, r = S.role, t = TODAY(), m = curMonth();
  const actifs = actifsAca(D), pages = (NAV[r] || []).filter(p => !p.startsWith('|') && p !== 'home');
  const tenues = D.seances.filter(s => s.statut === 'Tenue');
  const allP = D.presences.filter(p => tenues.some(s => s.id === p.seanceId));
  const base = allP.filter(p => p.statut !== 'J').length, tx = base ? Math.round(allP.filter(p => p.statut === 'P' || p.statut === 'R').length / base * 100) : null;
  const mats = new Set(actifs.map(a => a.matricule)), enc = D.encaissements.filter(e => mats.has(e.matricule));
  const fins = seesFinance() ? actifs.map(a => finance(D, a.id)) : [];
  const resteTot = sum(fins, f => f.reste), aJour = fins.filter(f => !f.reste).length, teeOk = fins.filter(f => f.teeOk).length;
  const encMois = sum(enc.filter(p => (p.date || '').startsWith(m)), p => p.montant);
  const sancA = D.sanctions.filter(s => s.statut === 'Active').length;
  const nom = S.user.nom || '';
  if (r === 'formateur') {
    const fs = myFormations(D), fids = fs.map(f => f.id), nbApp = new Set(fs.flatMap(f => enrolled(D, f.id).map(a => a.id))).size;
    const aFaire = D.seances.filter(s => fids.includes(s.formationId) && s.date <= t && s.statut === 'Programmée');
    const mesS = D.seances.filter(s => fids.includes(s.formationId) && s.date <= t && s.statut !== 'Annulée'), tenuesF = mesS.filter(s => s.statut === 'Tenue').length;
    const mesP = D.presences.filter(p => D.seances.some(s => s.id === p.seanceId && fids.includes(s.formationId) && s.statut === 'Tenue')), baseF = mesP.filter(p => p.statut !== 'J').length, txF = baseF ? Math.round(mesP.filter(p => p.statut === 'P' || p.statut === 'R').length / baseF * 100) : null;
    const exF = D.exercices.filter(e => fids.includes(e.formationId)), exNotes = exF.filter(e => D.notes.some(n => n.exerciceId === e.id && n.note !== '' && n.note != null)).length;
    return `${hero3dX({ prenom: (nom.split(/\s+/)[0] || ''), titre: 'Vos séances, vos apprenants.', lead: `${ROLES[r]} · ${fs.length} formation(s) · ${nbApp} apprenant(s) suivis.`, chips: [[aFaire.length, 'appel(s) à faire'], [txF == null ? '—' : txF + ' %', 'assiduité']], cta: [aFaire.length ? 'Faire l\'appel' : 'Mes séances', '#/seances'], cta2: ['Calendrier', '#/calendrier'] })}
    ${anneaux([{ v: txF, max: 100, txt: txF == null ? '—' : txF + '<small>%</small>', label: 'Assiduité de mes groupes', c: '#9cf06a', href: 'assiduite' }, { v: tenuesF, max: mesS.length, txt: `${tenuesF}<small>/${mesS.length}</small>`, label: 'Appels faits', c: '#5fdcea', href: 'seances' }, { v: exNotes, max: exF.length, txt: `${exNotes}<small>/${exF.length}</small>`, label: 'Exercices notés', c: '#c2a9ff', href: 'exercices' }])}
    ${carrousel(['seances', 'exercices', 'assiduite', 'calendrier'].filter(p => (NAV[r] || []).includes(p) || p === 'calendrier'), 'Votre espace')}
    ${aFaire.length ? `<div class="alert warn">${IC.alert}<div><b>${aFaire.length} séance(s) passée(s) sans appel.</b> <a href="#/seances">Faire l'appel maintenant</a></div></div>` : ''}
    ${statPair(['Appels à faire', aFaire.length], ['Exercices créés', D.exercices.filter(e => fids.includes(e.formationId)).length])}
    <div class="home-grid">${presChart(D, fids) || `<div class="card">${empty('Aucune séance tenue.', IC.chart)}</div>`}
    <div class="card"><div class="card-h"><h3>Mes prochaines séances</h3></div>${upcoming(D, fids).filter(e => e.type === 'Séance').slice(0, 5).map(evItem).join('') || empty('Aucune séance programmée.', IC.cal)}</div></div>`;
  }
  const fin = r === 'encaissement' || r === 'caisse';
  const hero = fin ? { label: 'Reste à recouvrer', value: money(resteTot), sub: `${aJour}/${actifs.length} apprenant(s) à jour · ${teeOk} T-shirt(s) soldé(s)` }
    : { label: 'Apprenants actifs', value: actifs.length, sub: `Assiduité globale ${tx == null ? '—' : tx + ' %'} · ${D.formations.filter(f => f.statut === 'En cours').length} formation(s) en cours` };
  const pair = seesFinance() ? statPair(['Encaissé ce mois', money(encMois)], ['Reste à recouvrer', money(resteTot)]) : statPair(['Assiduité globale', tx == null ? '—' : tx + ' %'], ['Sanctions actives', sancA]);
  // Graphique : encaissements des 6 derniers mois (finances) ou présences des 6 dernières séances
  const months = []; { let x = curMonth(); for (let i = 0; i < 6; i++) { months.unshift(x); const [y, mo] = x.split('-').map(Number); x = mo === 1 ? `${y - 1}-12` : `${y}-${pad(mo - 1)}`; } }
  const chart = fin ? barChart('Encaissements', '6 derniers mois', months.map(mm => new Date(mm + '-01T00:00:00').toLocaleDateString('fr-FR', { month: 'short' }).replace('.', '')), [{ name: 'Montant encaissé (FCFA)', values: months.map(mm => sum(enc.filter(e => (e.date || '').startsWith(mm)), e => e.montant)) }]) : presChart(D);
  const al = alertRows(D);
  const enCours = D.formations.filter(f => f.statut === 'En cours').length, inscrits = D.apprenants.filter(a => a.statut !== 'Abandon').length;
  const rg = fin
    ? [{ v: aJour, max: actifs.length, txt: `${aJour}<small>/${actifs.length}</small>`, label: 'Apprenants à jour', c: '#9cf06a', href: 'paiements' }, { v: teeOk, max: actifs.length, txt: `${teeOk}<small>/${actifs.length}</small>`, label: 'T-shirts soldés', c: '#ffcf6b', href: 'paiements' }, { v: tx, max: 100, txt: tx == null ? '—' : tx + '<small>%</small>', label: 'Assiduité globale', c: '#5fdcea' }]
    : [{ v: tx, max: 100, txt: tx == null ? '—' : tx + '<small>%</small>', label: 'Assiduité globale', c: '#9cf06a', href: pages.includes('assiduite') ? 'assiduite' : '' }, { v: actifs.length, max: inscrits, txt: `${actifs.length}<small>/${inscrits}</small>`, label: 'Apprenants actifs', c: '#5fdcea', href: pages.includes('apprenants') ? 'apprenants' : '' }, { v: enCours, max: D.formations.length, txt: `${enCours}<small>/${D.formations.length}</small>`, label: 'Formations en cours', c: '#c2a9ff', href: pages.includes('formations') ? 'formations' : '' }];
  return `${hero3dX({ prenom: (nom.split(/\s+/)[0] || ''), titre: fin ? 'Les encaissements, au clair.' : 'Pilotez la CVPB Académie.', lead: `${ROLES[r]} · ${hero.sub}`, chips: [[hero.value, hero.label]], cta: [pages.includes('seances') ? 'Gérer les séances' : 'Voir le calendrier', pages.includes('seances') ? '#/seances' : '#/calendrier'], cta2: pages.includes('calendrier') ? ['Calendrier', '#/calendrier'] : null })}
  ${anneaux(rg)}
  ${pair}
  ${carrousel(pages.slice(0, 14), 'Votre espace')}
  <div class="home-grid">
    ${chart || `<div class="card">${empty('Pas encore de données.', IC.chart)}</div>`}
    <div class="card"><div class="card-h"><h3>Prochaines séances & activités</h3><a class="btn btn-o btn-s" href="#/calendrier">Calendrier</a></div>${upcoming(D).slice(0, 5).map(evItem).join('') || empty('Rien de programmé.', IC.cal)}</div>
  </div>
  <div class="card" style="margin-top:16px"><div class="card-h"><h3>Apprenants à surveiller</h3><span class="b b-r">${al.length}</span></div>${al.slice(0, 8).map(x => `<div class="list-i">${avatarHTML(x.a.id, x.a.nom + ' ' + x.a.prenoms)}<div style="flex:1;min-width:0"><div class="t">${esc(x.a.nom)} ${esc(x.a.prenoms)}</div><div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:4px">${x.why.join('')}</div></div><button class="btn btn-o btn-s" data-act="fiche" data-id="${esc(x.a.id)}">${IC.eye}</button></div>`).join('') || empty('Aucune alerte. Tout est en ordre.', IC.ok)}</div>`;
}

// ---------- CALENDRIER ----------
PAGES.calendrier = D => {
  const tab = S.calTab || 'avenir', t = TODAY();
  const fids = isStudent() ? (D.apprenants[0]?.formations || []) : S.role === 'formateur' ? myFormations(D).map(f => f.id) : null;
  const s = D.seances.filter(x => !fids || fids.includes(x.formationId)).map(x => ({ id: x.id, k: 'seance', date: x.date, heure: x.heure, titre: x.theme || 'Séance de formation', sous: fName(D, x.formationId), type: 'Séance', statut: x.statut }));
  const a = D.activites.map(x => ({ id: x.id, k: 'activite', date: x.date, heure: x.heure, titre: x.titre, sous: [x.lieu, x.description].filter(Boolean).join(' — '), type: x.type || 'Activité' }));
  let ev = [...s, ...a].filter(e => tab === 'avenir' ? e.date >= t : e.date < t).sort((x, y) => (x.date + (x.heure || '')).localeCompare(y.date + (y.heure || '')));
  if (tab === 'passe') ev.reverse();
  const groups = {}; ev.forEach(e => (groups[e.date] = groups[e.date] || []).push(e));
  return `${roBanner()}<div class="toolbar"><div class="tabs" style="margin:0"><button class="${tab === 'avenir' ? 'on' : ''}" data-act="calTab" data-t="avenir">À venir</button><button class="${tab === 'passe' ? 'on' : ''}" data-act="calTab" data-t="passe">Passés</button></div><span class="sp"></span>${can('calendrier') ? `<button class="btn btn-p" data-act="activiteForm">${IC.plus} Nouvelle activité</button>` : ''}</div>
  <div class="card">${Object.entries(groups).map(([d, es]) => { const dd = toD(d); return `<div class="cal-day"><div class="date-box"><b>${dd.getDate()}</b><small>${dd.toLocaleDateString('fr-FR', { month: 'short' })}</small></div><div style="flex:1;min-width:0"><div class="small muted strong" style="text-transform:capitalize">${dd.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</div>${es.map(e => `<div style="display:flex;gap:10px;align-items:center;padding:6px 0"><div style="flex:1;min-width:0"><div class="t strong">${esc(e.titre)}</div><div class="small muted">${e.heure ? esc(e.heure) + ' · ' : ''}${esc(e.sous || '')}</div></div><span class="b ${e.type === 'Séance' ? 'b-p' : 'b-v'}">${esc(e.type)}</span>${e.statut === 'Annulée' ? '<span class="b b-r">Annulée</span>' : ''}${e.k === 'activite' && can('calendrier') ? `<button class="icon-btn" data-act="activiteForm" data-id="${e.id}">${IC.edit}</button><button class="icon-btn" data-act="activiteDel" data-id="${e.id}" style="color:var(--rouge)">${IC.trash}</button>` : ''}</div>`).join('')}</div></div>`; }).join('') || empty(tab === 'avenir' ? 'Aucun événement à venir.' : 'Aucun événement passé.', IC.cal)}</div>`;
};
ACT.calTab = d => { S.calTab = d.t; render(); };
ACT.activiteForm = d => {
  const x = d.id ? S.D.activites.find(a => a.id === d.id) : {};
  formModal({
    title: d.id ? 'Modifier l\'activité' : 'Nouvelle activité', values: x,
    fields: [{ k: 'titre', label: 'Titre', req: true }, { k: 'type', label: 'Type', type: 'select', options: ['Activité', 'Réunion', 'Atelier', 'Événement', 'Évaluation', 'Sortie'], req: true, half: true }, { k: 'lieu', label: 'Lieu / lien', half: true }, { k: 'date', label: 'Date', type: 'date', req: true, half: true }, { k: 'heure', label: 'Heure', type: 'time', half: true }, { k: 'description', label: 'Description', type: 'textarea' }, ...(d.id ? [] : [{ k: 'notif', label: 'Notifier les apprenants', type: 'select', options: [['oui', 'Oui, envoyer une notification à tous'], ['non', 'Non']], empty: false }])],
    onSubmit: async v => {
      const { notif, ...data } = v;
      if (d.id) await DB.update('activites', d.id, data); else { await DB.add('activites', { ...data, creePar: S.user.email }); if (notif === 'oui') await notify('all', 'activite', `Nouvelle activité : ${data.titre}`, `${fDate(data.date)}${data.heure ? ' à ' + data.heure : ''}${data.lieu ? ' — ' + data.lieu : ''}.`); }
      toast('Activité enregistrée', 'ok'); rerender();
    }
  });
};
ACT.activiteDel = d => confirmBox('Supprimer cette activité du calendrier ?', async () => { await DB.remove('activites', d.id); toast('Activité supprimée'); rerender(); }, 'Supprimer');

// ---------- FORMATIONS ----------
PAGES.formations = D => {
  const st = D.settings;
  return `${roBanner()}<div class="toolbar"><span class="muted">${D.formations.length} formation(s) au catalogue</span><span class="sp"></span>${can('formations') ? `<button class="btn btn-p" data-act="formationForm">${IC.plus} Nouvelle formation</button>` : ''}</div>
  <div class="grid g3">${D.formations.map(f => {
    const ins = enrolled(D, f.id), tenues = D.seances.filter(s => s.formationId === f.id && s.statut === 'Tenue').length;
    const txs = ins.map(a => presStats(D, a.id, f.id).taux).filter(x => x != null), tx = txs.length ? Math.round(sum(txs, x => x) / txs.length) : null;
    return `<div class="card" style="display:flex;flex-direction:column"><div class="card-b" style="flex:1"><div style="display:flex;gap:8px;align-items:flex-start;margin-bottom:8px"><span class="b ${f.statut === 'En cours' ? 'b-v' : f.statut === 'Terminée' ? 'b-g' : 'b-o'}">${esc(f.statut || '—')}</span><span class="b b-b">${esc(f.niveau || 'Tous niveaux')}</span><span class="b b-p" style="white-space:normal">${esc(f.domaine || '')}</span></div>
    <h3 style="font-size:15px;margin-bottom:4px">${esc(f.titre)}</h3><div class="small muted">${IC.user.replace('<svg', '<svg width="13" height="13"')} ${esc(f.formateurNom || 'Formateur non affecté')}</div><div class="small muted">${esc(f.jour || '')} ${esc(f.heure || '')}${f.lieu ? ' · ' + esc(f.lieu) : ''}</div>
    <div style="display:flex;gap:14px;margin-top:12px"><div><b>${ins.length}</b><div class="small muted">inscrits</div></div><div><b>${tenues}</b><div class="small muted">séances tenues</div></div><div><b>${tx == null ? '—' : tx + ' %'}</b><div class="small muted">assiduité</div></div></div></div>
    <div style="display:flex;gap:6px;padding:12px 18px;border-top:1px solid var(--line)"><button class="btn btn-o btn-s" data-act="formationVoir" data-id="${f.id}">${IC.eye} Inscrits</button><span style="flex:1"></span>${f.source === 'mgr' ? '<span class="b b-b">Pointée dans CVPB Manager</span>' : can('formations') ? `<button class="btn btn-o btn-s" data-act="formationForm" data-id="${f.id}">${IC.edit}</button><button class="btn btn-d btn-s" data-act="formationDel" data-id="${f.id}">${IC.trash}</button>` : ''}</div></div>`;
  }).join('') || `<div class="card">${empty('Aucune formation. Créez la première formation du catalogue.', IC.book)}</div>`}</div>`;
};
ACT.formationForm = d => {
  const D = S.D, f = d.id ? { niveau: 'Tous niveaux', ...D.formations.find(x => x.id === d.id) } : { statut: 'À venir', jour: 'Samedi', niveau: 'Tous niveaux' };
  const formateurs = D.users.filter(u => ['formateur', 'president', 'resp_formation', 'resp_suivi'].includes(acaRole(u))).map(u => [u.id, `${u.nom} (${ROLES[acaRole(u)]})`]);
  formModal({
    title: d.id ? 'Modifier la formation' : 'Nouvelle formation', values: f,
    fields: [{ k: 'titre', label: 'Intitulé de la formation', req: true }, { k: 'domaine', label: 'Domaine', type: 'select', options: DOMAINES, req: true }, { k: 'niveau', label: 'Niveau concerné', type: 'select', options: NIVEAUX_FORMATION, empty: false, hint: 'Seuls les étudiants de ce niveau pourront y être inscrits.' }, { k: 'formateurEmail', label: 'Formateur', type: 'select', options: formateurs, hint: 'Les formateurs sont ajoutés dans « Utilisateurs & accès ».' }, { k: 'codeCVPB', label: 'Formation correspondante dans CVPB Manager', type: 'select', options: (D.mgrFormations || []).map(m => [m.code || m.id, `${m.code || m.id} · ${m.intitule || ''}`]), hint: 'Les présences pointées dans CVPB Manager pour ce code s\'ajouteront automatiquement à cette formation.' }, { k: 'jour', label: 'Jour', type: 'select', options: ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'], half: true }, { k: 'heure', label: 'Horaire', ph: '09h00 – 11h00', half: true }, { k: 'lieu', label: 'Lieu / lien Meet' }, { k: 'debut', label: 'Date de début', type: 'date', half: true }, { k: 'fin', label: 'Date de fin', type: 'date', half: true }, { k: 'statut', label: 'Statut', type: 'select', options: ['À venir', 'En cours', 'Terminée'], req: true }, { k: 'objectifs', label: 'Objectifs pédagogiques', type: 'textarea' }],
    onSubmit: async v => {
      const u = D.users.find(u => u.id === v.formateurEmail); v.formateurNom = u ? u.nom : '';
      if (d.id) await DB.update('formations', d.id, v); else { await DB.add('formations', v); }
      if (v.formateurEmail && v.formateurEmail !== f.formateurEmail) await notify(v.formateurEmail, 'activite', 'Formation affectée', `Vous êtes formateur de « ${v.titre} ».`);
      toast('Formation enregistrée', 'ok'); rerender();
    }
  });
};
ACT.formationDel = d => { const D = S.D; if (enrolled(D, d.id).length || D.seances.some(s => s.formationId === d.id)) return toast('Impossible : des apprenants ou séances sont liés à cette formation. Passez-la en « Terminée ».', 'bad'); confirmBox('Supprimer définitivement cette formation ?', async () => { await DB.remove('formations', d.id); toast('Formation supprimée'); rerender(); }, 'Supprimer'); };
ACT.formationVoir = d => {
  const D = S.D, f = D.formations.find(x => x.id === d.id), ins = enrolled(D, d.id);
  openModal({ title: esc(f.titre), wide: true, noFooter: true, body: `<p class="small muted" style="margin-bottom:12px">${ins.length} inscrit(s) · Formateur : ${esc(f.formateurNom || '—')}</p><div class="tbl-wrap"><table><thead><tr><th>Apprenant</th><th>Matricule</th><th>Assiduité</th><th>Moyenne</th></tr></thead><tbody>${ins.map(a => { const p = presStats(D, a.id, f.id); return `<tr><td class="strong">${esc(a.nom)} ${esc(a.prenoms)}</td><td>${esc(a.matricule)}</td><td>${tauxBadge(p.taux, D.settings.seuilAssiduite)} <span class="small muted">${p.P + p.R}/${p.total}</span></td><td>${moyBadge(moyenne(D, a.id, f.id))}</td></tr>`; }).join('') || '<tr><td colspan="4" class="center muted">Aucun inscrit</td></tr>'}</tbody></table></div>` });
};

// ---------- APPRENANTS ----------
PAGES.apprenants = D => {
  const q = lower(S.qApp || ''), fl = S.fApp || '', nv = S.nApp || '', st = D.settings, fin = seesFinance();
  const list = D.apprenants.filter(a => (!fl || (a.formations || []).includes(fl)) && (!nv || a.niveau === nv) && (!q || lower(`${a.nom} ${a.prenoms} ${a.matricule} ${a.id} ${a.specialite}`).includes(q))).sort((a, b) => (a.nom + a.prenoms).localeCompare(b.nom + b.prenoms));
  const horsListe = D.apprenants.filter(a => !a.surListe).length, dispo = D.etudiants.filter(e => e.statut === 'Actif' && !D.apprenants.some(a => a.matricule === e.id)).length;
  return `${roBanner()}<div class="alert info">${IC.info}<div>La liste des étudiants vient de <b>CVPB Manager</b> (${D.etudiants.filter(e => e.statut === 'Actif').length} étudiant(s) actif(s)). Seul un étudiant de cette liste peut être inscrit à l'Académie et se connecter. ${dispo} étudiant(s) actif(s) ne sont pas encore inscrits à l'Académie.<br>Inscrits par niveau : ${NIVEAUX.map(n => `<b>${nivCourt(n)}</b> ${D.apprenants.filter(a => a.niveau === n).length}`).join(' · ')}</div></div>
  ${horsListe ? `<div class="alert bad">${IC.lock}<div><b>${horsListe} apprenant(s) n'ont plus accès</b> : ils ne figurent plus comme « Actif » dans la liste de CVPB Manager. Leur dossier Académie est conservé mais la connexion leur est refusée.</div></div>` : ''}
  <div class="toolbar"><input class="inp search" placeholder="Rechercher (nom, matricule, e-mail)…" value="${esc(S.qApp || '')}" id="qApp"><select class="inp" style="max-width:150px" id="nApp"><option value="">Tous niveaux</option>${niveauxPresents(D).map(n => `<option ${nv === n ? 'selected' : ''}>${n}</option>`).join('')}</select><select class="inp" style="max-width:240px" id="fApp"><option value="">Toutes les formations</option>${D.formations.map(f => `<option value="${f.id}" ${fl === f.id ? 'selected' : ''}>${esc(f.titre)}</option>`).join('')}</select><span class="sp"></span><button class="btn btn-o" data-act="appExport">${IC.down} Exporter</button>${can('apprenants') ? `<button class="btn btn-o" data-act="appLot">${IC.users} Inscrire une promotion</button><button class="btn btn-p" data-act="appForm">${IC.plus} Inscrire un étudiant</button>` : ''}</div>
  <div class="card tbl-wrap"><table><thead><tr><th>Apprenant</th><th class="hide-m">Spécialité</th><th class="hide-m">Formations</th><th>Assiduité</th><th>Moyenne</th>${fin ? '<th>Reste à payer</th>' : ''}<th>Accès</th><th></th></tr></thead><tbody>
  ${list.map(a => { const p = presStats(D, a.id), m = moyenne(D, a.id); return `<tr><td><div class="who-c">${avatarHTML(a.id, a.nom + ' ' + a.prenoms, 's')}<div><div class="strong">${esc(a.nom)} ${esc(a.prenoms)}</div><div class="small muted">${esc(a.matricule)} · ${esc(a.id)}</div></div></div></td><td class="hide-m small">${esc(a.specialite)}<div class="muted">${esc(a.niveau)}${a.typeFormation ? ' · ' + esc(a.typeFormation.replace('Formation ', '')) : ''}</div></td><td class="hide-m">${(a.formations || []).map(fid => `<span class="b b-p" style="margin:1px">${esc((D.formations.find(f => f.id === fid) || {}).titre?.split(' ')[0] || '?')}</span>`).join('')}</td><td>${tauxBadge(p.taux, st.seuilAssiduite)}</td><td>${moyBadge(m)}</td>${fin ? `<td>${(r => r ? `<span class="b b-o">${money(r)}</span>` : '<span class="b b-v">À jour</span>')(finance(D, a.id).reste)}</td>` : ''}<td>${!a.surListe ? `<span class="b b-r" title="Statut CVPB Manager : ${esc(a.statutCVPB)}">Hors liste CVPB</span>` : `<span class="b ${a.statut === 'Actif' ? 'b-v' : a.statut === 'Suspendu' ? 'b-o' : 'b-g'}">${esc(a.statut)}</span>`}</td><td class="right" style="white-space:nowrap"><button class="icon-btn" data-act="fiche" data-id="${esc(a.id)}" title="Fiche">${IC.eye}</button>${can('apprenants') ? `<button class="icon-btn" data-act="appForm" data-id="${esc(a.id)}" title="Modifier">${IC.edit}</button>` : ''}</td></tr>`; }).join('') || `<tr><td colspan="8">${empty('Aucun apprenant inscrit à l\'Académie.', IC.users)}</td></tr>`}
  </tbody></table></div>`;
};
document.addEventListener('input', e => { if (e.target.id === 'qApp') { S.qApp = e.target.value; clearTimeout(S._t); S._t = setTimeout(() => { render().then(() => { const i = $('#qApp'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }); }, 350); } });
document.addEventListener('change', e => { if (e.target.id === 'bulQ') { S.bulQ = e.target.value; render(); return; } if (e.target.id === 'fApp') { S.fApp = e.target.value; render(); } if (e.target.id === 'nApp') { S.nApp = e.target.value; render(); } if (e.target.id === 'fSel') { S.fSel = e.target.value; render(); } });
ACT.appExport = () => { const D = S.D, fin = seesFinance(); exportCSV('apprenants_cvpb_academie', ['Matricule CVPB', 'Nom', 'E-mail UVCI', 'Spécialité', 'Niveau', 'Type de formation', 'Formations', 'Assiduité %', 'Moyenne', ...(fin ? ['Reste à payer'] : []), 'Statut Académie', 'Statut CVPB Manager'], D.apprenants.map(a => [a.matricule, `${a.nom} ${a.prenoms}`, a.id, a.specialite, a.niveau, a.typeFormation || 'À préciser', (a.formations || []).map(f => fName(D, f)).join(' | '), presStats(D, a.id).taux ?? '', moyenne(D, a.id) ?? '', ...(fin ? [finance(D, a.id).reste] : []), a.statut, a.statutCVPB])); };
ACT.appForm = d => {
  const D = S.D, a = d.id ? D.apprenants.find(x => x.id === d.id) : { statut: 'Actif', formations: [] };
  const libres = D.etudiants.filter(e => e.statut === 'Actif' && !D.apprenants.some(x => x.matricule === e.id)).sort((x, y) => (x.nom || '').localeCompare(y.nom || ''));
  const fields = [
    ...(d.id ? [] : [{ k: 'niv', label: 'Niveau', type: 'select', options: niveauxPresents(S.D), empty: false, onChange: (v, m) => {
        const sel = m.querySelector('#f_matricule'), cur = sel.value;
        sel.innerHTML = '<option value="">— Choisir —</option>' + libres.filter(e => e.niveau === v.niv).map(e => `<option value="${esc(e.id)}" ${e.id === cur ? 'selected' : ''}>${esc(e.nom)} — ${esc(e.id)}${e.academie ? ' · Académie ✓' : ''}</option>`).join('');
        m.querySelectorAll('#f_formations input').forEach(i => { const f = D.formations.find(x => x.id === i.value); const ok = niveauOk(f?.niveau, v.niv); i.disabled = !ok; if (!ok) i.checked = false; i.parentElement.style.opacity = ok ? 1 : .4; });
      } },
      { k: 'matricule', label: 'Étudiant (liste CVPB Manager)', type: 'select', req: true, options: libres.map(e => [e.id, `${e.nom} — ${e.id}${e.academie ? ' · Académie ✓' : ''}`]), hint: libres.length ? 'Seuls les étudiants « Actif » de CVPB Manager apparaissent ici.' : 'Aucun étudiant disponible : ajoutez-le d\'abord dans CVPB Manager (Responsable des encaissements).' },
      { k: 'email', label: `Son e-mail UVCI (@${CONFIG.allowedDomain})`, type: 'email', req: true, hint: "C'est cet e-mail qui lui permettra de se connecter." }]),
    { k: 'formations', label: 'Formations suivies', type: 'checks', options: D.formations.filter(f => f.source !== 'mgr' && ((f.statut !== 'Terminée' && (!d.id || niveauOk(f.niveau, a.niveau))) || (a.formations || []).includes(f.id))).map(f => [f.id, `${f.titre} (${nivCourt(f.niveau || 'Tous niveaux')})`]) },
    { k: 'statut', label: 'Statut à l\'Académie', type: 'select', options: ['Actif', 'Suspendu', 'Abandon'], req: true }];
  formModal({
    title: d.id ? 'Modifier l\'inscription' : 'Inscrire un étudiant à l\'Académie', values: { niv: S.nApp || 'Licence 1', ...a }, fields,
    intro: d.id ? `<div class="alert ${a.surListe ? 'info' : 'bad'}">${IC.info}<div><b>${esc(a.nom)} ${esc(a.prenoms)}</b> · ${esc(a.matricule)} · ${esc(a.id)}<br>Statut dans CVPB Manager : <b>${esc(a.statutCVPB)}</b>${a.surListe ? '' : ' — accès refusé tant qu\'il n\'est pas « Actif » dans CVPB Manager.'}</div></div>` : '',
    onSubmit: async v => {
      if (!d.id) {
        const email = lower(v.email), e = D.etudiants.find(x => x.id === v.matricule);
        if (!e || e.statut !== 'Actif') { toast('Cet étudiant n\'est pas « Actif » dans CVPB Manager.', 'bad'); return false; }
        const horsNiv = (v.formations || []).filter(fid => !niveauOk((D.formations.find(f => f.id === fid) || {}).niveau, e.niveau));
        if (horsNiv.length) { toast(`Formation non ouverte au niveau ${e.niveau} : ${fName(D, horsNiv[0])}`, 'bad'); return false; }
        if (!email.endsWith('@' + CONFIG.allowedDomain)) { toast(`L'e-mail doit se terminer par @${CONFIG.allowedDomain}`, 'bad'); return false; }
        if (D.apprenants.some(x => x.id === email)) { toast('Cet e-mail est déjà rattaché à un apprenant.', 'bad'); return false; }
        if (D.apprenants.some(x => x.matricule === v.matricule)) { toast('Cet étudiant est déjà inscrit à l\'Académie.', 'bad'); return false; }
        if (acaRole(D.users.find(x => x.id === email))) { toast('Cet e-mail appartient à un membre du personnel.', 'bad'); return false; }
        await DB.set('apprenants', email, { matricule: v.matricule, formations: v.formations, statut: v.statut, dateInscription: TODAY(), inscritPar: S.user.email });
        await notify(email, 'annonce', 'Bienvenue à la CVPB Académie 🎓', `Votre espace est ouvert. Matricule : ${v.matricule}.`);
        toast(`${e.nom} inscrit(e) à l'Académie`, 'ok');
      } else {
        const added = (v.formations || []).filter(f => !(a.formations || []).includes(f));
        await DB.update('apprenants', d.id, { formations: (v.formations || []).filter(f => !f.startsWith('mgr_')), statut: v.statut });
        for (const f of added) await notify(d.id, 'activite', 'Inscription à une formation', `Vous êtes inscrit(e) à « ${fName(D, f)} ».`);
        if (v.statut !== a.statut) await notify(d.id, 'annonce', 'Statut de votre dossier', `Votre statut à l'Académie est désormais : ${v.statut}.`);
        toast('Inscription mise à jour', 'ok');
      }
      rerender();
    }
  });
};
ACT.appLot = () => {
  const D = S.D;
  let niv = S.nApp || 'Licence 2';
  const body = () => {
    const libres = D.etudiants.filter(e => e.statut === 'Actif' && e.niveau === niv && !D.apprenants.some(x => x.matricule === e.id)).sort((x, y) => (x.nom || '').localeCompare(y.nom || ''));
    const fs = D.formations.filter(f => f.source !== 'mgr' && f.statut !== 'Terminée' && niveauOk(f.niveau, niv));
    return `<div class="fld"><label>Niveau</label><div class="tabs" style="margin:0">${niveauxPresents(S.D).map(n => `<button type="button" class="${n === niv ? 'on' : ''}" data-niv="${n}">${n}</button>`).join('')}</div></div>
    <div class="fld"><label>Formations à attribuer à tous</label><div class="chk" id="lotF">${fs.map(f => `<label><input type="checkbox" value="${f.id}"> ${esc(f.titre)}</label>`).join('') || `<span class="small muted">Aucune formation ouverte au niveau ${niv}. Créez-la d'abord (Formations → niveau « ${niv} » ou « Tous niveaux »).</span>`}</div></div>
    <div class="alert info">${IC.info}<div>${libres.length} étudiant(s) « Actif » de <b>${niv}</b> dans CVPB Manager ne sont pas encore inscrits. Saisissez l'e-mail UVCI de ceux à inscrire ; les lignes vides sont ignorées.</div></div>
    ${libres.map(e => `<div class="appel-row" style="flex-wrap:wrap"><div style="flex:1;min-width:160px"><div class="strong">${esc(e.nom)}</div><div class="small muted">${esc(e.id)} · ${esc(e.specialite || '')}</div></div><input class="inp" style="flex:1;min-width:200px" type="email" data-lot="${esc(e.id)}" placeholder="prenom.nom@${CONFIG.allowedDomain}"></div>`).join('') || empty(`Aucun étudiant de ${niv} disponible. Ajoutez-les d'abord dans CVPB Manager (Responsable des encaissements), avec le niveau « ${niv} ».`, IC.users)}`;
  };
  const m = openModal({
    title: 'Inscrire une promotion', wide: true, ok: 'Inscrire', body: body(), onOk: async (m) => {
      const fsel = [...m.querySelectorAll('#lotF input:checked')].map(i => i.value);
      const rows = [...m.querySelectorAll('[data-lot]')].map(i => ({ mat: i.dataset.lot, email: lower(i.value) })).filter(r => r.email);
      if (!rows.length) { toast('Saisissez au moins un e-mail.', 'bad'); return false; }
      const vus = new Set();
      for (const r of rows) {
        if (!r.email.endsWith('@' + CONFIG.allowedDomain)) { toast(`E-mail invalide : ${r.email}`, 'bad'); return false; }
        if (vus.has(r.email) || D.apprenants.some(x => x.id === r.email) || acaRole(D.users.find(x => x.id === r.email))) { toast(`E-mail déjà utilisé : ${r.email}`, 'bad'); return false; }
        vus.add(r.email);
      }
      for (const r of rows) {
        await DB.set('apprenants', r.email, { matricule: r.mat, formations: fsel, statut: 'Actif', dateInscription: TODAY(), inscritPar: S.user.email });
        await notify(r.email, 'annonce', 'Bienvenue à la CVPB Académie 🎓', `Votre espace est ouvert. Matricule : ${r.mat}.`);
      }
      toast(`${rows.length} étudiant(s) de ${niv} inscrit(s)`, 'ok'); S.nApp = niv; rerender();
    }
  });
  const wire = () => m.querySelectorAll('[data-niv]').forEach(b => b.onclick = () => { niv = b.dataset.niv; m.querySelector('.modal-b').innerHTML = body(); wire(); });
  wire();
};
ACT.fiche = d => {
  const D = S.D, a = D.apprenants.find(x => x.id === d.id); if (!a) return;
  const st = D.settings, fs = D.formations.filter(f => (a.formations || []).includes(f.id)), fin = seesFinance() ? finance(D, a.id) : null;
  const sanc = D.sanctions.filter(s => s.email === a.id);
  openModal({
    title: 'Fiche apprenant', wide: true, noFooter: true, body: `<div id="ficheP">
    <div style="display:flex;gap:14px;align-items:center;margin-bottom:16px">${avatarHTML(a.id, a.nom + ' ' + a.prenoms, 'l')}<div style="flex:1"><h3 style="font-size:17px">${esc(a.nom)} ${esc(a.prenoms)}</h3><div class="small muted">${esc(a.matricule)} · ${esc(a.id)} · ${esc(a.specialite)} · ${esc(a.niveau)}${a.typeFormation ? ' · ' + esc(a.typeFormation) : ''}</div><span class="b ${a.statut === 'Actif' ? 'b-v' : 'b-o'}">Académie : ${esc(a.statut)}</span> <span class="b ${a.surListe ? 'b-v' : 'b-r'}">CVPB : ${esc(a.statutCVPB)}</span></div></div>
    ${navMoi().includes('bulletins') ? `<div style="margin:0 0 8px"><button class="btn btn-o btn-s" data-act="bulVoir" data-id="${esc(a.id)}">${IC.star} Voir le bulletin</button></div>` : ''}
    <h4 style="margin:8px 0">Résultats par formation</h4><div class="tbl-wrap"><table><thead><tr><th>Formation</th><th>Séances</th><th>P</th><th>R</th><th>A</th><th>J</th><th>Assiduité</th><th>Moyenne</th></tr></thead><tbody>${fs.map(f => { const p = presStats(D, a.id, f.id); return `<tr><td class="strong">${esc(f.titre)}</td><td>${p.total}</td><td>${p.P}</td><td>${p.R}</td><td>${p.A}</td><td>${p.J}</td><td>${tauxBadge(p.taux, st.seuilAssiduite)}</td><td>${moyBadge(moyenne(D, a.id, f.id))}</td></tr>`; }).join('') || '<tr><td colspan="8" class="muted center">Aucune formation</td></tr>'}</tbody></table></div>
    ${fin ? `<h4 style="margin:16px 0 8px">Situation financière (registre CVPB Manager)${fin.red.actif ? ` <span class="b b-o" title="${esc(fin.red.motif)}">Réduction ${fin.red.type === 'pct' ? fin.red.valeur + ' %' : money(fin.red.valeur)}</span>` : ''}</h4><div class="grid g3">${kpi(IC.money, 'v2', money(fin.paye), 'Payé (obligatoire)')}${kpi(IC.chart, 'v1', money(fin.du), 'Dû à ce jour')}${kpi(IC.alert, fin.reste ? 'v3' : 'v2', money(fin.reste), 'Reste à payer')}</div><p class="small" style="margin-top:8px">T-shirt : ${fin.teeOk ? '<span class="b b-v">Soldé</span>' : `<span class="b b-r">${money(fin.tee)} / ${money(st.teeshirt)}</span>`} · Cotisations : ${fin.parMois.map(m => `<span class="b ${m.reste ? (m.paye ? 'b-o' : 'b-r') : 'b-v'}" style="margin:1px">${m.code} ${fMois(m.mois)} : ${money(m.paye)}</span>`).join(' ')}</p>` : ''}
    <h4 style="margin:16px 0 8px">Discipline</h4>${sanc.map(s => `<div class="small" style="padding:4px 0"><span class="b ${s.statut === 'Active' ? 'b-r' : 'b-g'}">${esc(s.type)}</span> ${fShort(s.date)} — ${esc(s.motif)} (${esc(s.statut)})</div>`).join('') || '<p class="small muted">Aucune sanction.</p>'}</div>`
  });
};

// ---------- SÉANCES & APPEL ----------
function formationFilter(D) {
  const fs = myFormations(D); if (S.fSel && !fs.some(f => f.id === S.fSel)) S.fSel = '';
  return `<select class="inp" style="max-width:280px" id="fSel"><option value="">${S.role === 'formateur' ? 'Toutes mes formations' : 'Toutes les formations'}</option>${fs.map(f => `<option value="${f.id}" ${S.fSel === f.id ? 'selected' : ''}>${esc(f.titre)}</option>`).join('')}</select>`;
}
// v27 · mode de la séance : en ligne (Meet) ou présentiel. Le lien Meet est dans la collection aca_seances_liens (jamais dans la séance).
const MODES_S = { meet: 'En ligne (Meet)', presentiel: 'Présentiel' };
const IC_VID = I('<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3z"/>'), IC_PIN = I('<path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>');
const modeDe = s => s.mode === 'meet' || s.mode === 'presentiel' ? s.mode : (s.source === 'mgr' ? (/en ligne|meet|zoom/i.test(s.lieu || '') || s.lien ? 'meet' : s.lieu ? 'presentiel' : '') : '');
const modeBadge = s => { const m = modeDe(s); return m === 'meet' ? `<span class="b b-b mode">${IC_VID} En ligne (Meet)</span>` : m === 'presentiel' ? `<span class="b b-v mode">${IC_PIN} Présentiel</span>` : ''; };
const lienSeance = (D, s) => s.lien || ((D.liens || []).find(l => l.id === s.id) || {}).lien || '';
PAGES.seances = D => {
  const fids = myFormations(D).map(f => f.id), t = TODAY();
  const list = D.seances.filter(s => fids.includes(s.formationId) && (!S.fSel || s.formationId === S.fSel)).sort((a, b) => b.date.localeCompare(a.date));
  const late = list.filter(s => s.date <= t && s.statut === 'Programmée').length, aVal = list.filter(s => s.aValider && s.source !== 'mgr' && s.statut === 'Tenue');
  return `${roBanner()}${aVal.length ? `<div class="alert ${peutValider('academie') ? 'warn' : 'info'}">${IC.info}<div><b>${aVal.length} séance(s) avec appel fait, en attente de validation.</b> ${peutValider('academie') ? 'Vérifiez la feuille de présence puis validez : seules les séances validées comptent dans l\'assiduité et le certificat.' : 'Le Président (ou un valideur désigné) doit valider la feuille de présence.'}</div></div>` : ''}${late ? `<div class="alert warn">${IC.alert}<div><b>${late} séance(s) passée(s) sans appel.</b> Faites l'appel pour que l'assiduité des apprenants soit à jour.</div></div>` : ''}
  <div class="toolbar">${formationFilter(D)}<span class="sp"></span>${can('seances') ? `<button class="btn btn-p" data-act="seanceForm">${IC.plus} Programmer une séance</button>` : ''}</div>
  <div class="card tbl-wrap"><table><thead><tr><th>Date</th><th>Formation</th><th>Thème</th><th>Statut</th><th>Présences</th><th></th></tr></thead><tbody>
  ${list.map(s => { const pr = D.presences.filter(p => p.seanceId === s.id), np = pr.filter(p => p.statut === 'P' || p.statut === 'R').length; return `<tr><td><div class="strong">${fShort(s.date)}</div><div class="small muted">${esc(s.heure || '')}</div></td><td>${esc(fName(D, s.formationId))}</td><td>${esc(s.theme || '—')}<div style="margin-top:4px">${modeBadge(s)}</div>${modeDe(s) === 'presentiel' && s.lieu ? `<div class="small muted">${esc(s.lieu)}</div>` : ''}</td><td><span class="b ${s.statut === 'Tenue' ? 'b-v' : s.statut === 'Annulée' ? 'b-r' : s.date <= t ? 'b-o' : 'b-p'}">${s.statut === 'Programmée' && s.date <= t ? 'Appel à faire' : esc(s.statut)}</span>${s.aValider && s.source !== 'mgr' && s.statut === 'Tenue' ? '<div><span class="b b-o">À valider</span></div>' : ''}</td><td>${pr.length ? `${np}/${pr.length}` : '—'}</td><td class="right" style="white-space:nowrap">${s.source === 'mgr' ? `<span class="b b-b">CVPB Manager${s.aValider ? ' · à valider' : ''}</span>${s.statut === 'Tenue' ? ` <button class="btn btn-o btn-s" data-act="appelVoir" data-id="${s.id}">${IC.eye}</button>` : ''}` : can('seances') && s.statut !== 'Annulée' ? `<button class="btn ${s.statut === 'Tenue' ? 'btn-o' : 'btn-g'} btn-s" data-act="appel" data-id="${s.id}">${IC.check} ${s.statut === 'Tenue' ? 'Modifier l\'appel' : 'Faire l\'appel'}</button>` : `<button class="btn btn-o btn-s" data-act="appelVoir" data-id="${s.id}">${IC.eye}</button>`}${s.aValider && s.source !== 'mgr' && s.statut === 'Tenue' && peutValider('academie') ? ` <button class="btn btn-p btn-s" data-act="seanceValider" data-id="${s.id}">${IC.check} Valider</button>` : ''}${can('seances') && s.source !== 'mgr' ? ` <button class="icon-btn" data-act="seanceForm" data-id="${s.id}">${IC.edit}</button>` : ''}</td></tr>`; }).join('') || `<tr><td colspan="6">${empty('Aucune séance programmée.', IC.cal)}</td></tr>`}
  </tbody></table></div>`;
};
ACT.seanceForm = d => {
  const D = S.D, s = d.id ? D.seances.find(x => x.id === d.id) : { formationId: S.fSel || '', statut: 'Programmée', date: TODAY() };
  formModal({
    title: d.id ? 'Modifier la séance' : 'Programmer une séance', values: { ...s, mode: modeDe(s), lien: d.id ? lienSeance(D, s) : '', heure: s.heure || (D.formations.find(f => f.id === s.formationId) || {}).heure },
    fields: [{ k: 'formationId', label: 'Formation', type: 'select', options: formationOpts(D), req: true }, { k: 'date', label: 'Date', type: 'date', req: true, half: true }, { k: 'heure', label: 'Horaire', ph: '09h00 – 11h00', half: true },
      { k: 'mode', label: 'Où se déroule la séance ?', type: 'select', options: Object.entries(MODES_S), req: true },
      { k: 'lieu', label: 'Lieu et salle', ph: 'Nom du lieu, salle', when: v => v.mode === 'presentiel', hint: 'Affiché aux apprenants inscrits.' },
      { k: 'lien', label: 'Lien Google Meet', ph: 'https://meet.google.com/…', when: v => v.mode === 'meet', hint: 'Visible seulement par les apprenants inscrits à cette formation, le jour de la séance.' },
      { k: 'theme', label: 'Thème / contenu de la séance', req: true }, { k: 'statut', label: 'Statut', type: 'select', options: d.id ? ['Programmée', 'Tenue', 'Annulée'] : ['Programmée', 'Annulée'], req: true }],
    onSubmit: async v => {
      const lien = String(v.lien || '').trim(), lieu = String(v.lieu || '').trim();
      if (v.mode === 'meet' && lien && !/^https:\/\//i.test(lien)) { toast('Le lien doit commencer par https://', 'bad'); return false; }
      if (v.mode === 'presentiel' && !lieu) { toast('Indiquez le lieu et la salle.', 'bad'); return false; }
      const data = { formationId: v.formationId, date: v.date, heure: v.heure || '', theme: v.theme, statut: v.statut, mode: v.mode, lieu: v.mode === 'presentiel' ? lieu : '' };
      let id = d.id;
      if (d.id) { await DB.update('seances', d.id, data); Object.assign(s, data); if (v.statut === 'Annulée' && s.statut !== 'Annulée') for (const a of enrolled(D, v.formationId)) await notify(a.id, 'activite', 'Séance annulée', `La séance « ${v.theme} » (${fName(D, v.formationId)}) du ${fDate(v.date)} est annulée.`); }
      else { id = await DB.add('seances', { ...data, creePar: S.user.email }); D.seances.push({ ...data, id }); for (const a of enrolled(D, v.formationId)) await notify(a.id, 'activite', 'Nouvelle séance programmée', `${fName(D, v.formationId)} — « ${v.theme} », ${fDate(v.date)}${v.heure ? ' · ' + v.heure : ''} · ${MODES_S[v.mode]}${v.mode === 'presentiel' ? ' (' + lieu + ')' : ''}.`); }
      D.liens = (D.liens || []).filter(l => l.id !== id);
      if (v.mode === 'meet' && lien) { await DB.set('seances_liens', id, { formationId: v.formationId, lien }); D.liens.push({ id, formationId: v.formationId, lien }); }
      else if (d.id) await DB.remove('seances_liens', id).catch(() => { });
      toast('Séance enregistrée', 'ok'); rerender();
    }
  });
};
ACT.seanceValider = async d => {
  const D = S.D, s = D.seances.find(x => x.id === d.id); if (!s || !peutValider('academie')) return;
  const patch = { aValider: false, validePar: S.user.email, valideLe: new Date().toISOString() };
  await DB.update('seances', s.id, patch); Object.assign(s, patch);
  toast('Présences validées', 'ok'); rerender();
};
ACT.appelVoir = d => { const D = S.D, s = D.seances.find(x => x.id === d.id); openModal({ title: 'Feuille de présence', noFooter: true, body: `<p class="small muted">${esc(fName(D, s.formationId))} · ${fDate(s.date)}</p>${enrolled(D, s.formationId).map(a => { const p = D.presences.find(p => p.seanceId === s.id && p.email === a.id); return `<div class="appel-row"><div style="flex:1">${esc(a.nom)} ${esc(a.prenoms)}</div>${p ? `<span class="b ${PRES_BADGE[p.statut]}">${PRES_LABEL[p.statut]}</span>` : '<span class="b b-g">—</span>'}</div>`; }).join('')}` }); };
ACT.appel = d => {
  const D = S.D, s = D.seances.find(x => x.id === d.id), ins = enrolled(D, s.formationId);
  const cur = {}; ins.forEach(a => { const p = D.presences.find(p => p.seanceId === s.id && p.email === a.id); cur[a.id] = p ? p.statut : 'P'; });
  const m = openModal({
    title: `Appel — ${esc(fName(D, s.formationId))}`, ok: 'Valider l\'appel', okClass: 'btn-g', wide: true,
    body: `<div style="display:flex;gap:8px;align-items:center;margin-bottom:8px;flex-wrap:wrap"><span class="small muted" style="flex:1">${fDate(s.date)} · ${esc(s.theme || '')} · ${ins.length} inscrit(s)</span><button class="btn btn-o btn-s" id="allP">Tous présents</button></div>
    <div class="small muted" style="margin-bottom:6px">P = Présent · R = Retard · A = Absent · J = Absence justifiée</div>
    ${ins.map(a => `<div class="appel-row"><div style="flex:1;min-width:0"><div class="strong">${esc(a.nom)} ${esc(a.prenoms)}</div><div class="small muted">${esc(a.matricule)}</div></div><div class="seg" data-email="${esc(a.id)}">${['P', 'R', 'A', 'J'].map(k => `<button type="button" class="${k} ${cur[a.id] === k ? 'on' : ''}" data-v="${k}">${k}</button>`).join('')}</div></div>`).join('') || empty('Aucun apprenant inscrit à cette formation.')}`,
    onOk: async () => {
      const prev = {}; D.presences.filter(p => p.seanceId === s.id).forEach(p => prev[p.email] = p.statut);
      for (const a of ins) {
        const st = cur[a.id];
        await DB.set('presences', `${s.id}_${a.id.replace(/[^a-z0-9]/gi, '_')}`, { seanceId: s.id, formationId: s.formationId, email: a.id, statut: st, date: s.date, par: S.user.email });
        if (st !== prev[a.id] && (st === 'A' || st === 'R')) await notify(a.id, 'assiduite', st === 'A' ? 'Absence enregistrée' : 'Retard enregistré', `${fName(D, s.formationId)} — séance du ${fDate(s.date)}. Si votre absence est justifiée, contactez le Responsable Suivi & Accompagnement.`);
      }
      const auto = peutValider('academie'), maj = { statut: 'Tenue', appelPar: S.user.email, appelLe: new Date().toISOString(), aValider: !auto, ...(auto ? { validePar: S.user.email, valideLe: new Date().toISOString() } : {}) };
      await DB.update('seances', s.id, maj); Object.assign(s, maj);
      toast(auto ? 'Appel enregistré et validé' : 'Appel enregistré : il reste à faire valider les présences', 'ok'); rerender();
    }
  });
  m.querySelectorAll('.seg').forEach(seg => seg.onclick = e => { const b = e.target.closest('button'); if (!b) return; cur[seg.dataset.email] = b.dataset.v; seg.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); });
  const ap = m.querySelector('#allP'); if (ap) ap.onclick = () => { ins.forEach(a => cur[a.id] = 'P'); m.querySelectorAll('.seg button').forEach(x => x.classList.toggle('on', x.dataset.v === 'P')); };
};

// ---------- EXERCICES & NOTES ----------
PAGES.exercices = D => {
  const fids = myFormations(D).map(f => f.id);
  const list = D.exercices.filter(e => fids.includes(e.formationId) && (!S.fSel || e.formationId === S.fSel)).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  return `${roBanner()}<div class="toolbar">${formationFilter(D)}<span class="sp"></span>${can('exercices') ? `<button class="btn btn-p" data-act="exoForm">${IC.plus} Nouvel exercice</button>` : ''}</div>
  <div class="card tbl-wrap"><table><thead><tr><th>Exercice</th><th>Formation</th><th>Date</th><th>Barème</th><th>Notés</th><th>Moy. classe</th><th></th></tr></thead><tbody>
  ${list.map(e => { const ins = enrolled(D, e.formationId), ns = D.notes.filter(n => n.exerciceId === e.id && n.note !== '' && n.note != null), mc = ns.length ? sum(ns, n => n.note) / ns.length : null; return `<tr><td><div class="strong">${esc(e.titre)}</div><div class="small muted">${esc(e.type || '')} · coef. ${esc(e.coef || 1)}</div></td><td>${esc(fName(D, e.formationId))}</td><td>${fShort(e.date)}</td><td>/${esc(e.bareme)}</td><td><span class="b ${ns.length >= ins.length && ins.length ? 'b-v' : 'b-o'}">${ns.length}/${ins.length}</span></td><td>${mc == null ? '—' : mc.toFixed(2) + '/' + e.bareme}</td><td class="right" style="white-space:nowrap">${e.source === 'quiz' ? `<a class="btn btn-o btn-s" href="#/quiz">${IC.check} Évaluation en ligne</a>` : e.source === 'mgr' ? `<span class="b b-g" title="Notes saisies et validées dans CVPB Manager">CVPB Manager</span>` : can('exercices') ? `<button class="btn btn-g btn-s" data-act="notesForm" data-id="${e.id}">${IC.star} Saisir les notes</button> <button class="icon-btn" data-act="exoForm" data-id="${e.id}">${IC.edit}</button><button class="icon-btn" style="color:var(--rouge)" data-act="exoDel" data-id="${e.id}">${IC.trash}</button>` : `<button class="btn btn-o btn-s" data-act="notesVoir" data-id="${e.id}">${IC.eye}</button>`}</td></tr>`; }).join('') || `<tr><td colspan="7">${empty('Aucun exercice.', IC.star)}</td></tr>`}
  </tbody></table></div>`;
};
ACT.exoForm = d => {
  const D = S.D, e0 = d.id ? D.exercices.find(x => x.id === d.id) : { formationId: S.fSel || '', bareme: 20, coef: 1, date: TODAY(), type: 'Exercice pratique' }, e = { ...e0, rubrique: rubriqueDe(e0) };
  formModal({
    title: d.id ? 'Modifier l\'exercice' : 'Nouvel exercice', values: e,
    fields: [{ k: 'formationId', label: 'Formation', type: 'select', options: formationOpts(D), req: true }, { k: 'titre', label: 'Intitulé', req: true }, { k: 'rubrique', label: 'Compte dans le bulletin en', type: 'select', options: RUB_OPTS, req: true }, { k: 'type', label: 'Type', type: 'select', options: ['Exercice pratique', 'Devoir', 'Quiz', 'Projet', 'Évaluation finale'], req: true, half: true }, { k: 'date', label: 'Date / échéance', type: 'date', req: true, half: true }, { k: 'bareme', label: 'Noté sur', type: 'number', min: 1, req: true, half: true }, { k: 'coef', label: 'Coefficient', type: 'number', min: 1, step: 1, req: true, half: true }, { k: 'consigne', label: 'Consigne', type: 'textarea' }],
    onSubmit: async v => {
      if (d.id) await DB.update('exercices', d.id, v); else { await DB.add('exercices', { ...v, creePar: S.user.email }); for (const a of enrolled(D, v.formationId)) await notify(a.id, 'note', 'Nouvel exercice', `${fName(D, v.formationId)} — « ${v.titre} » (échéance : ${fDate(v.date)}).`); }
      toast('Exercice enregistré', 'ok'); rerender();
    }
  });
};
ACT.exoDel = d => { if (S.D.notes.some(n => n.exerciceId === d.id)) return toast('Des notes existent déjà pour cet exercice : suppression impossible.', 'bad'); confirmBox('Supprimer cet exercice ?', async () => { await DB.remove('exercices', d.id); rerender(); }, 'Supprimer'); };
ACT.notesVoir = d => { const D = S.D, e = D.exercices.find(x => x.id === d.id); openModal({ title: esc(e.titre), noFooter: true, body: enrolled(D, e.formationId).map(a => { const n = D.notes.find(n => n.exerciceId === e.id && n.email === a.id); return `<div class="appel-row"><div style="flex:1">${esc(a.nom)} ${esc(a.prenoms)}</div><b>${n && n.note !== '' ? n.note + '/' + e.bareme : '—'}</b></div>`; }).join('') }); };
ACT.notesForm = d => {
  const D = S.D, e = D.exercices.find(x => x.id === d.id), ins = enrolled(D, e.formationId);
  const nid = a => `${e.id}_${a.id.replace(/[^a-z0-9]/gi, '_')}`;
  openModal({
    title: `Notes — ${esc(e.titre)}`, ok: 'Enregistrer les notes', okClass: 'btn-g', wide: true,
    body: `<p class="small muted" style="margin-bottom:10px">${esc(fName(D, e.formationId))} · noté sur ${e.bareme} · coef. ${e.coef || 1}. Laissez vide si non rendu.</p>${ins.map(a => { const n = D.notes.find(n => n.exerciceId === e.id && n.email === a.id) || {}; return `<div class="appel-row" style="flex-wrap:wrap"><div style="flex:1;min-width:150px"><div class="strong">${esc(a.nom)} ${esc(a.prenoms)}</div><div class="small muted">${esc(a.matricule)}</div></div><input class="inp note-inp" type="number" min="0" max="${e.bareme}" step="0.25" data-n="${esc(a.id)}" value="${esc(n.note ?? '')}" placeholder="/${e.bareme}"><input class="inp" style="flex:1;min-width:150px" data-c="${esc(a.id)}" value="${esc(n.commentaire || '')}" placeholder="Appréciation (facultatif)"></div>`; }).join('') || empty('Aucun apprenant inscrit.')}`,
    onOk: async (m) => {
      for (const a of ins) {
        const raw = m.querySelector(`[data-n="${CSS.escape(a.id)}"]`).value, com = m.querySelector(`[data-c="${CSS.escape(a.id)}"]`).value.trim();
        const old = D.notes.find(n => n.exerciceId === e.id && n.email === a.id);
        if (raw === '' && !old) continue;
        const note = raw === '' ? '' : Number(raw);
        if (note !== '' && (note < 0 || note > e.bareme)) { toast(`Note invalide pour ${a.nom}`, 'bad'); return false; }
        if (old && old.note === note && (old.commentaire || '') === com) continue;
        await DB.set('notes', nid(a), { exerciceId: e.id, formationId: e.formationId, email: a.id, note, commentaire: com, date: TODAY(), par: S.user.email });
        if (note !== '') await notify(a.id, 'note', 'Nouvelle note disponible', `${fName(D, e.formationId)} — « ${e.titre} » : ${note}/${e.bareme}.`);
      }
      toast('Notes enregistrées', 'ok'); rerender();
    }
  });
};

// ---------- ASSIDUITÉ ----------
PAGES.assiduite = D => {
  const st = D.settings, fs = myFormations(D).filter(f => !S.fSel || f.id === S.fSel);
  const rows = []; fs.forEach(f => enrolled(D, f.id).forEach(a => rows.push({ a, f, p: presStats(D, a.id, f.id) })));
  rows.sort((x, y) => (x.p.taux ?? 101) - (y.p.taux ?? 101));
  const enAlerte = rows.filter(r => r.p.taux != null && r.p.taux < st.seuilAssiduite);
  return `<div class="alert info">${IC.info}<div><b>Méthode de calcul :</b> taux = (Présences + Retards) ÷ (Présences + Retards + Absences non justifiées). Les absences justifiées ne pénalisent pas. Seuil d'alerte : <b>${st.seuilAssiduite} %</b>.</div></div>
  <div class="toolbar">${formationFilter(D)}<span class="sp"></span><button class="btn btn-o" data-act="assExport">${IC.down} Exporter</button>${PEDAGO.includes(S.role) && enAlerte.length ? `<button class="btn btn-p" data-act="assRelance">${IC.send} Alerter les ${enAlerte.length} apprenant(s) sous le seuil</button>` : ''}</div>
  <div class="card tbl-wrap"><table><thead><tr><th>Apprenant</th><th>Formation</th><th class="center">Séances</th><th class="center">P</th><th class="center">R</th><th class="center">A</th><th class="center">J</th><th style="min-width:140px">Taux</th></tr></thead><tbody>
  ${rows.map(r => `<tr><td class="strong">${esc(r.a.nom)} ${esc(r.a.prenoms)}</td><td class="small">${esc(r.f.titre)}</td><td class="center">${r.p.total}</td><td class="center">${r.p.P}</td><td class="center">${r.p.R}</td><td class="center">${r.p.A}</td><td class="center">${r.p.J}</td><td><div style="display:flex;gap:8px;align-items:center">${prog(r.p.taux)}${tauxBadge(r.p.taux, st.seuilAssiduite)}</div></td></tr>`).join('') || `<tr><td colspan="8">${empty('Aucune donnée d\'assiduité.', IC.chart)}</td></tr>`}
  </tbody></table></div>`;
};
ACT.assExport = () => { const D = S.D, rows = []; myFormations(D).forEach(f => enrolled(D, f.id).forEach(a => { const p = presStats(D, a.id, f.id); rows.push([a.matricule, `${a.nom} ${a.prenoms}`, f.titre, p.total, p.P, p.R, p.A, p.J, p.taux ?? '']); })); exportCSV('assiduite_cvpb_academie', ['Matricule', 'Apprenant', 'Formation', 'Séances', 'Présent', 'Retard', 'Absent', 'Justifié', 'Taux %'], rows); };
ACT.assRelance = () => {
  const D = S.D, st = D.settings, rows = []; myFormations(D).forEach(f => enrolled(D, f.id).forEach(a => { const p = presStats(D, a.id, f.id); if (p.taux != null && p.taux < st.seuilAssiduite) rows.push({ a, f, p }); }));
  confirmBox(`Envoyer une alerte d'assiduité à ${rows.length} apprenant(s) ?`, async () => { for (const r of rows) await notify(r.a.id, 'assiduite', 'Alerte assiduité', `Votre taux de présence en « ${r.f.titre} » est de ${r.p.taux} % (minimum attendu : ${st.seuilAssiduite} %). Merci de régulariser votre présence.`); toast('Alertes envoyées', 'ok'); rerender(); }, 'Envoyer', 'btn-p');
};

// ---------- SANCTIONS ----------
PAGES.sanctions = D => {
  const list = D.sanctions.slice().sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  return `${roBanner()}<div class="toolbar"><span class="muted">${list.filter(s => s.statut === 'Active').length} sanction(s) active(s) · ${list.length} au total</span><span class="sp"></span>${can('sanctions') ? `<button class="btn btn-d" data-act="sanctionForm">${IC.gavel} Prononcer une sanction</button>` : ''}</div>
  <div class="card tbl-wrap"><table><thead><tr><th>Date</th><th>Apprenant</th><th>Sanction</th><th>Motif</th><th>Statut</th><th></th></tr></thead><tbody>
  ${list.map(s => `<tr><td>${fShort(s.date)}</td><td class="strong">${esc(aName(D, s.email))}</td><td><span class="b ${s.type === 'Avertissement' ? 'b-o' : 'b-r'}">${esc(s.type)}</span></td><td>${esc(s.motif)}${s.formationId ? `<div class="small muted">${esc(fName(D, s.formationId))}</div>` : ''}</td><td><span class="b ${s.statut === 'Active' ? 'b-r' : 'b-g'}">${esc(s.statut)}</span></td><td class="right">${can('sanctions') && s.statut === 'Active' ? `<button class="btn btn-o btn-s" data-act="sanctionLever" data-id="${s.id}">Lever</button>` : ''}</td></tr>`).join('') || `<tr><td colspan="6">${empty('Aucune sanction prononcée.', IC.gavel)}</td></tr>`}
  </tbody></table></div>`;
};
ACT.sanctionForm = () => {
  const D = S.D;
  formModal({
    title: 'Prononcer une sanction', ok: 'Notifier la sanction', intro: `<div class="alert warn">${IC.alert}<div>L'apprenant recevra immédiatement une notification. Assurez-vous que les faits sont établis et que l'apprenant a été entendu.</div></div>`,
    values: { date: TODAY() },
    fields: [{ k: 'email', label: 'Apprenant', type: 'select', options: D.apprenants.filter(a => a.surListe && a.statut !== 'Abandon').map(a => [a.id, `${a.nom} ${a.prenoms} (${a.matricule})`]), req: true }, { k: 'type', label: 'Type de sanction', type: 'select', options: SANCTIONS, req: true, half: true }, { k: 'date', label: 'Date', type: 'date', req: true, half: true }, { k: 'formationId', label: 'Formation concernée (facultatif)', type: 'select', options: D.formations.map(f => [f.id, f.titre]) }, { k: 'motif', label: 'Motif (faits reprochés)', type: 'textarea', req: true }, { k: 'mesure', label: 'Mesure / conditions de levée', type: 'textarea', rows: 2 }],
    onSubmit: async v => {
      await DB.add('sanctions', { ...v, statut: 'Active', par: S.user.email });
      await notify(v.email, 'sanction', `Sanction : ${v.type}`, `Motif : ${v.motif}${v.mesure ? ' — ' + v.mesure : ''}`);
      if (v.type.startsWith('Suspension') || v.type.startsWith('Exclusion')) await DB.update('apprenants', v.email, { statut: 'Suspendu' });
      toast('Sanction enregistrée et notifiée', 'ok'); rerender();
    }
  });
};
ACT.sanctionLever = d => { const s = S.D.sanctions.find(x => x.id === d.id); confirmBox(`Lever la sanction « ${esc(s.type)} » de ${esc(aName(S.D, s.email))} ?`, async () => { await DB.update('sanctions', s.id, { statut: 'Levée', leveeLe: TODAY(), leveePar: S.user.email }); const a = S.D.apprenants.find(a => a.id === s.email); if (a && a.statut === 'Suspendu') await DB.update('apprenants', a.id, { statut: 'Actif' }); await notify(s.email, 'sanction', 'Sanction levée', `Votre sanction (${s.type}) a été levée.`); toast('Sanction levée', 'ok'); rerender(); }, 'Lever', 'btn-g'); };

// ---------- ENCAISSEMENTS ----------
const natureCourte = e => { const n = lower(e.nature); return n.startsWith('inscription') ? 'Inscription' : n.includes('t-shirt') ? 'T-shirt' : n.includes('cotisation') ? 'Cotisation' : (e.nature || 'Autre'); };
PAGES.paiements = D => {
  const tab = S.payTab || 'situation', st = D.settings, m = curMonth();
  const actifs = actifsAca(D), mats = new Set(D.apprenants.map(a => a.matricule));
  const enc = D.encaissements.filter(e => mats.has(e.matricule)).sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.num || '').localeCompare(a.num || ''));
  const fins = actifs.map(a => ({ a, f: finance(D, a.id) }));
  const head = `<div class="alert info">${IC.info}<div>Les paiements sont enregistrés <b>uniquement dans CVPB Manager</b> (registre d'encaissement). Cette page les lit automatiquement : il n'y a rien à ressaisir. Barème : T-shirt <b>${money(st.teeshirt)}</b> (une seule fois) · cotisation <b>${money(st.mensualite)}</b>/mois (échelonnable) · ${fMois(st.moisDebut)} → ${fMois(st.moisFin)}.</div></div>
  <div class="grid g4" style="margin-bottom:16px">${kpi(IC.chart, 'v1', money(sum(enc.filter(p => (p.date || '').startsWith(m)), p => p.montant)), 'Encaissé ce mois')}${kpi(IC.ok, 'v2', `${fins.filter(x => !x.f.reste).length}/${actifs.length}`, 'Apprenants à jour')}${kpi(IC.alert, 'v3', money(sum(fins, x => x.f.reste)), 'Reste à recouvrer')}${kpi(IC.user, 'v5', `${fins.filter(x => x.f.teeOk).length}/${actifs.length}`, 'T-shirts soldés')}</div>
  <div class="toolbar"><div class="tabs" style="margin:0"><button class="${tab === 'situation' ? 'on' : ''}" data-act="payTab" data-t="situation">Situation des apprenants</button><button class="${tab === 'historique' ? 'on' : ''}" data-act="payTab" data-t="historique">Encaissements</button></div><span class="sp"></span><button class="btn btn-o" data-act="payExport">${IC.down} Exporter</button>${can('paiements') ? `<button class="btn btn-p" data-act="payRelanceAll">${IC.send} Relancer les retardataires</button>` : ''}</div>`;
  if (tab === 'historique') return head + `<div class="card tbl-wrap"><table><thead><tr><th>N°</th><th>Date</th><th>Apprenant</th><th>Nature</th><th class="right">Montant</th><th class="hide-m">Mode</th><th class="hide-m">Encaissé par</th></tr></thead><tbody>${enc.map(p => `<tr><td class="small">${esc(p.num || p.id)}</td><td>${fShort(p.date)}</td><td class="strong">${esc(aName(D, (D.apprenants.find(a => a.matricule === p.matricule) || {}).id) || p.nom)}</td><td>${esc(natureCourte(p))}${p.mois ? ` <span class="small muted">${esc(p.mois)}</span>` : ''}</td><td class="right strong">${money(p.montant)}</td><td class="hide-m">${esc(p.mode || '')}</td><td class="hide-m small">${esc(p.encaissePar || '')}</td></tr>`).join('') || `<tr><td colspan="7">${empty('Aucun encaissement pour les apprenants de l\'Académie.', IC.money)}</td></tr>`}</tbody></table></div>`;
  return head + `<div class="card tbl-wrap"><table><thead><tr><th>Apprenant</th><th>T-shirt</th><th>Cotisations</th><th>Total payé</th><th>Reste à payer</th><th></th></tr></thead><tbody>${fins.sort((x, y) => y.f.reste - x.f.reste).map(({ a, f }) => `<tr><td><div class="who-c">${avatarHTML(a.id, a.nom + ' ' + a.prenoms, 's')}<div><div class="strong">${esc(a.nom)} ${esc(a.prenoms)}</div><div class="small muted">${esc(a.matricule)}</div></div></div></td><td>${f.teeOk ? '<span class="b b-v">Soldé</span>' : `<span class="b b-r">${money(f.tee)}</span>`}</td><td>${f.parMois.map(x => `<span class="b ${x.reste ? (x.paye ? 'b-o' : 'b-r') : 'b-v'}" style="margin:1px" title="${fMois(x.mois)}">${x.code} ${x.paye ? Math.round(x.paye / 100) / 10 + 'k' : '0'}</span>`).join('')}${f.avance ? ` <span class="b b-b">+${money(f.avance)} d'avance</span>` : ''}</td><td>${money(f.total)}</td><td>${f.reste ? `<span class="b b-o">${money(f.reste)}</span>` : '<span class="b b-v">À jour</span>'}</td><td class="right">${can('paiements') && f.reste ? `<button class="btn btn-o btn-s" data-act="payRelance" data-email="${esc(a.id)}" title="Envoyer un rappel">${IC.send}</button>` : ''}</td></tr>`).join('') || `<tr><td colspan="6">${empty('Aucun apprenant actif.')}</td></tr>`}</tbody></table></div>`;
};
ACT.payTab = d => { S.payTab = d.t; render(); };
ACT.payExport = () => { const D = S.D; exportCSV('situation_financiere_academie', ['Matricule', 'Apprenant', 'T-shirt payé', 'Cotisations payées', 'Total payé', 'Dû à ce jour', 'Reste à payer'], actifsAca(D).map(a => { const f = finance(D, a.id); return [a.matricule, `${a.nom} ${a.prenoms}`, Math.min(f.tee, D.settings.teeshirt), sum(f.parMois, m => m.paye) + f.avance, f.total, f.du, f.reste]; })); };
ACT.payRelance = d => { const f = finance(S.D, d.email); confirmBox(`Envoyer un rappel de paiement (${money(f.reste)}) à ${esc(aName(S.D, d.email))} ?`, async () => { await notify(d.email, 'paiement', 'Rappel de paiement', `Votre reste à payer est de ${money(f.reste)}${f.teeOk ? '' : ' (dont le T-shirt)'}. Merci de régulariser auprès de la Responsable des encaissements.`); toast('Rappel envoyé', 'ok'); }, 'Envoyer', 'btn-p'); };
ACT.payRelanceAll = () => { const D = S.D, l = actifsAca(D).map(a => ({ a, f: finance(D, a.id) })).filter(x => x.f.reste > 0); if (!l.length) return toast('Tous les apprenants sont à jour.', 'ok'); confirmBox(`Envoyer un rappel de paiement à ${l.length} apprenant(s) non à jour ?`, async () => { for (const x of l) await notify(x.a.id, 'paiement', 'Rappel de paiement', `Votre reste à payer est de ${money(x.f.reste)}. Merci de régulariser auprès de la Responsable des encaissements.`); toast('Rappels envoyés', 'ok'); }, 'Envoyer', 'btn-p'); };

// ---------- ANNONCES ----------
PAGES.annonces = D => `${roBanner()}<div class="toolbar"><span class="muted">Envoyez une notification aux apprenants (tous, par formation ou individuellement).</span><span class="sp"></span>${can('annonces') ? `<button class="btn btn-p" data-act="annonceForm">${IC.send} Nouvelle annonce</button>` : ''}</div>
<div class="card">${D.annonces.slice().sort((a, b) => (b.date || '').localeCompare(a.date || '')).map(a => `<div class="list-i"><div class="ic v1" style="background:var(--violet-l);color:var(--violet)">${IC.mega}</div><div style="flex:1;min-width:0"><div class="t">${esc(a.titre)}</div><div class="small" style="color:var(--ink-2)">${esc(a.message)}</div><div class="small muted">${esc(a.cible)} · ${fDT(a.date)} · ${esc((D.users.find(u => u.id === a.par) || {}).nom || a.par)}</div></div><span class="b b-p">${a.nb} dest.</span></div>`).join('') || empty('Aucune annonce envoyée.', IC.mega)}</div>`;
ACT.annonceForm = () => {
  const D = S.D;
  formModal({
    title: 'Nouvelle annonce', ok: 'Envoyer', values: { cible: 'all', cat: 'annonce' },
    fields: [{ k: 'cible', label: 'Destinataires', type: 'select', empty: false, options: [['all', 'Tous les apprenants'], ['formation', 'Les inscrits d\'une formation'], ['un', 'Un apprenant']], req: true }, { k: 'formationId', label: 'Formation', type: 'select', options: D.formations.map(f => [f.id, f.titre]), when: v => v.cible === 'formation' }, { k: 'email', label: 'Apprenant', type: 'select', options: actifsAca(D).map(a => [a.id, `${a.nom} ${a.prenoms}`]), when: v => v.cible === 'un' }, { k: 'cat', label: 'Catégorie', type: 'select', empty: false, options: [['annonce', 'Annonce'], ['activite', 'Activité'], ['paiement', 'Paiement'], ['assiduite', 'Assiduité']] }, { k: 'titre', label: 'Titre', req: true }, { k: 'message', label: 'Message', type: 'textarea', rows: 4, req: true }],
    onSubmit: async v => {
      let dests = [], cible = 'Tous les apprenants';
      if (v.cible === 'all') dests = ['all'];
      else if (v.cible === 'formation') { if (!v.formationId) { toast('Choisissez la formation.', 'bad'); return false; } dests = enrolled(D, v.formationId).map(a => a.id); cible = 'Formation : ' + fName(D, v.formationId); }
      else { if (!v.email) { toast('Choisissez l\'apprenant.', 'bad'); return false; } dests = [v.email]; cible = aName(D, v.email); }
      for (const d of dests) await notify(d, v.cat, v.titre, v.message);
      await DB.add('annonces', { titre: v.titre, message: v.message, cat: v.cat, cible, nb: v.cible === 'all' ? actifsAca(D).length : dests.length, date: new Date().toISOString(), par: S.user.email });
      toast('Annonce envoyée', 'ok'); rerender();
    }
  });
};

// ---------- NOTIFICATIONS ----------
PAGES.notifications = D => {
  const f = S.nTab || 'all', list = D.notifications.filter(n => f === 'all' || (f === 'unread' ? !isRead(n) : n.cat === f));
  setTimeout(() => markRead(list.slice(0, 30).map(n => n.id)), 1500);
  return `<div class="toolbar"><div class="tabs" style="margin:0">${[['all', 'Toutes'], ['unread', 'Non lues'], ['activite', 'Activités'], ['paiement', 'Paiements'], ['sanction', 'Discipline'], ['note', 'Notes'], ['assiduite', 'Assiduité'], ['aide', 'Aide']].map(([k, l]) => `<button class="${f === k ? 'on' : ''}" data-act="nTab" data-t="${k}">${l}</button>`).join('')}</div><span class="sp"></span><button class="btn btn-o btn-s" data-act="nAllRead">Tout marquer comme lu</button></div>
  <div class="card">${list.map(notifItem).join('') || empty('Aucune notification.', IC.bell)}</div>`;
};
ACT.nTab = d => { S.nTab = d.t; render(); };
ACT.nAllRead = async () => { await markRead(S.D.notifications.map(n => n.id)); render(); };

// ---------- ESPACE ÉTUDIANT ----------
PAGES.mesformations = D => {
  const me = S.user.email, a = D.apprenants[0] || {}, st = D.settings;
  const fs = D.formations.filter(f => (a.formations || []).includes(f.id));
  return fs.map(f => {
    const p = presStats(D, me, f.id), m = moyenne(D, me, f.id), ss = D.seances.filter(s => s.formationId === f.id).sort((x, y) => y.date.localeCompare(x.date));
    const map = {}; D.presences.forEach(x => map[x.seanceId] = x.statut);
    return `<div class="card" style="margin-bottom:16px"><div class="card-h"><div style="flex:1"><h3>${esc(f.titre)}</h3><div class="small muted">${f.source === 'mgr' ? 'Présences pointées dans CVPB Manager' : `${esc(f.formateurNom || '')} · ${esc(f.jour || '')} ${esc(f.heure || '')}${f.lieu ? ' · ' + esc(f.lieu) : ''}`}</div></div>${tauxBadge(p.taux, st.seuilAssiduite)}</div>
    <div class="card-b"><div class="grid g4" style="margin-bottom:14px">${kpi(IC.check, 'v2', p.P, 'Présences')}${kpi(IC.clock, 'v3', p.R, 'Retards')}${kpi(IC.x, 'v4', p.A, 'Absences')}${kpi(IC.star, 'v5', m == null ? '—' : m.toFixed(2), 'Moyenne /20')}</div>${prog(p.taux)}<div class="small muted" style="margin-top:6px">${p.P + p.R} séance(s) suivie(s) sur ${p.total} · ${p.J} absence(s) justifiée(s)</div></div>
    <div class="tbl-wrap"><table><thead><tr><th>Date</th><th>Thème</th><th>Ma présence</th></tr></thead><tbody>${ss.map(s => `<tr><td>${fShort(s.date)}</td><td>${esc(s.theme || '—')} ${modeBadge(s)}${s.aValider ? ' <span class="b b-o">en attente de validation</span>' : ''}</td><td>${s.statut === 'Tenue' ? (map[s.id] ? `<span class="b ${PRES_BADGE[map[s.id]]}">${PRES_LABEL[map[s.id]]}</span>` : '<span class="b b-g">Non inscrit</span>') : `<span class="b ${s.statut === 'Annulée' ? 'b-r' : 'b-p'}">${esc(s.statut)}</span>`}</td></tr>`).join('') || '<tr><td colspan="3" class="center muted">Aucune séance</td></tr>'}</tbody></table></div></div>`;
  }).join('') || `<div class="card">${empty('Vous n\'êtes inscrit à aucune formation. Rapprochez-vous du Responsable Formation.', IC.book)}</div>`;
};
PAGES.mesnotes = D => {
  const me = S.user.email, a = D.apprenants[0] || {};
  const fs = D.formations.filter(f => (a.formations || []).includes(f.id)), mg = moyenne(D, me);
  return `<div class="grid g3" style="margin-bottom:16px">${kpi(IC.star, 'v5', mg == null ? '—' : mg.toFixed(2) + '/20', 'Moyenne générale')}${kpi(IC.check, 'v2', D.notes.filter(n => n.note !== '').length, 'Exercices notés')}${kpi(IC.clock, 'v3', D.exercices.filter(e => (a.formations || []).includes(e.formationId) && !D.notes.some(n => n.exerciceId === e.id && n.note !== '')).length, 'En attente de note')}</div>` +
    fs.map(f => { const ex = D.exercices.filter(e => e.formationId === f.id).sort((x, y) => (y.date || '').localeCompare(x.date || '')), m = moyenne(D, me, f.id); return `<div class="card" style="margin-bottom:16px"><div class="card-h"><h3>${esc(f.titre)}</h3>${moyBadge(m)}</div><div class="tbl-wrap"><table class="tbl-m"><thead><tr><th>Exercice</th><th>Date</th><th>Coef.</th><th>Note</th><th>Appréciation</th></tr></thead><tbody>${ex.map(e => { const n = D.notes.find(n => n.exerciceId === e.id); const v = n && n.note !== '' ? +n.note : null; return `<tr><td><div class="strong">${esc(e.titre)}</div><div class="small muted">${esc(e.type || '')}</div></td><td>${fShort(e.date)}</td><td>${esc(e.coef || 1)}</td><td>${v == null ? '<span class="b b-g">Non noté</span>' : `<span class="b ${v / e.bareme >= .6 ? 'b-v' : v / e.bareme >= .5 ? 'b-o' : 'b-r'}">${v}/${e.bareme}</span>`}</td><td class="small">${esc(n?.commentaire || '')}</td></tr>`; }).join('') || '<tr><td colspan="5" class="center muted">Aucun exercice pour le moment</td></tr>'}</tbody></table></div></div>`; }).join('');
};

// ============================================================
// BULLETIN · moyenne par formation = Théorie 20 % + Exercices pratiques 30 % + Projet de fin de formation 50 %
// (pondérations modifiables dans Paramètres). Moyenne générale = moyenne des formations notées.
// Tant qu'une rubrique n'a aucune note, la moyenne est PROVISOIRE (calculée sur les rubriques notées).
// ============================================================
const RUBRIQUES = [['theorie', 'Évaluation théorique'], ['pratique', 'Exercices pratiques'], ['projet', 'Projet de fin de formation']];
const RUB_LIB = Object.fromEntries(RUBRIQUES);
const RUB_OPTS = RUBRIQUES.map(([k, l]) => [k, l]);
// Rubrique par défaut selon le type d'évaluation (CVPB Manager, exercices, quiz) ; un choix explicite l'emporte.
const RUB_PAR_TYPE = {
  'Évaluation en ligne': 'theorie', 'Quiz': 'theorie', 'Interrogation': 'theorie', 'Examen': 'theorie', 'Évaluation finale': 'theorie', 'Devoir': 'theorie',
  'Exercice pratique': 'pratique', 'Travaux pratiques': 'pratique', 'Séance pratique': 'pratique', 'Travail de groupe': 'pratique', 'Exposé': 'pratique', 'Participation': 'pratique', 'Autre': 'pratique', 'Évaluation': 'pratique',
  'Projet': 'projet', 'Projet de fin de formation': 'projet'
};
const rubriqueDe = e => RUB_LIB[e.rubrique] ? e.rubrique : (RUB_PAR_TYPE[e.type] || 'pratique');
const poidsBulletin = st => ({ theorie: +(st?.poidsTheorie ?? 20), pratique: +(st?.poidsPratique ?? 30), projet: +(st?.poidsProjet ?? 50) });
const r2 = x => Math.round(x * 100) / 100;
function bulletinFormation(D, email, fid) {
  const P = poidsBulletin(D.settings), rub = {};
  RUBRIQUES.forEach(([k]) => rub[k] = { s: 0, c: 0, notes: [], moy: null });
  D.exercices.filter(e => e.formationId === fid).forEach(e => {
    const n = D.notes.find(n => n.exerciceId === e.id && n.email === email), k = rubriqueDe(e);
    const ok = n && n.note !== '' && n.note != null, v20 = ok ? (+n.note / (+e.bareme || 20)) * 20 : null;
    rub[k].notes.push({ e, n: ok ? n : null, v20 });
    if (ok) { const co = +e.coef || 1; rub[k].s += v20 * co; rub[k].c += co; }
  });
  let s = 0, w = 0;
  RUBRIQUES.forEach(([k]) => { const r = rub[k]; if (r.c) { r.moy = r2(r.s / r.c); s += r.moy * P[k]; w += P[k]; } });
  const manque = RUBRIQUES.filter(([k]) => P[k] > 0 && !rub[k].c).map(([k]) => k);
  const nbEval = RUBRIQUES.reduce((a, [k]) => a + rub[k].notes.length, 0);
  return { rub, poids: P, moy: w ? r2(s / w) : null, complet: !manque.length, manque, nbEval };
}
function bulletinEleve(D, email) {
  const app = D.apprenants.find(a => a.id === email);
  const fs = D.formations.filter(f => (app?.formations || []).includes(f.id)).map(f => ({ f, b: bulletinFormation(D, email, f.id) }));
  const notees = fs.filter(x => x.b.moy != null);
  const mg = notees.length ? r2(notees.reduce((a, x) => a + x.b.moy, 0) / notees.length) : null;
  // une formation sans aucune évaluation (tutorat, activités…) ne bloque pas le bulletin
  const evaluees = fs.filter(x => x.b.nbEval > 0);
  return { app, fs, mg, complet: notees.length > 0 && evaluees.every(x => x.b.moy != null && x.b.complet) };
}
const decision = (D, m, enCours) => m == null ? (enCours ? '<span class="b b-g">En cours</span>' : '<span class="b b-g">Pas encore noté</span>') : m >= (+D.settings.noteMin || 10) ? '<span class="b b-v">Validée</span>' : '<span class="b b-r">Non validée</span>';
function bulletinHTML(D, email) {
  const B = bulletinEleve(D, email), a = B.app || {}, P = poidsBulletin(D.settings), ps = presStats(D, email), R = rangsDe(D, email);
  S._fem = false;
  const f2 = m => m == null ? '—' : m.toFixed(2).replace('.', ',');
  return `<div class="bulletin card">
  <div class="bul-h"><img src="logo.png" alt="" width="56" height="56"><div><div class="small muted">Communauté Virtuelle de Port-Bouët</div><h2 style="margin:2px 0">Bulletin de notes · CVPB Académie</h2><div class="small muted">Année ${esc(D.settings.annee || '')} · édité le ${fDate(TODAY())}</div></div></div>
  <div class="bul-id"><div><span class="muted small">Apprenant</span><b>${esc(a.nom || '')} ${esc(a.prenoms || '')}</b></div><div><span class="muted small">Matricule</span><b>${esc(a.matricule || '—')}</b></div><div><span class="muted small">Niveau UVCI</span><b>${esc(a.niveau || '—')}</b></div><div><span class="muted small">Spécialité</span><b>${esc(a.specialite || '—')}</b></div></div>
  <p class="small muted" style="margin:10px 0">Moyenne de chaque formation : évaluation théorique <b>${P.theorie} %</b> · exercices pratiques <b>${P.pratique} %</b> · projet de fin de formation <b>${P.projet} %</b>. Chaque note est ramenée sur 20 ; dans une rubrique, les notes comptent selon leur coefficient.</p>
  ${B.fs.length ? B.fs.map(({ f, b }) => `<div class="bul-f">
    <div class="bul-ft"><h3>${esc(f.titre)}</h3><div style="display:flex;gap:6px;align-items:center">${b.moy != null && !b.complet ? '<span class="b b-o">Provisoire</span>' : ''}${decision(D, b.complet ? b.moy : null, b.moy != null)}<b class="bul-m">${f2(b.moy)}<small>/20</small></b></div></div>
    ${b.moy != null && R ? `<div class="small" style="margin:-2px 0 8px">Rang dans la formation : ${rangHTML(R.formations[f.id])}</div>` : ''}
    ${!b.nbEval ? '<p class="small muted" style="margin:0">Pas d\'évaluation notée dans cette formation : elle ne compte pas dans la moyenne générale.</p>' : `<div class="tbl-wrap"><table class="tbl-bul"><thead><tr><th>Rubrique</th><th>Poids</th><th>Évaluations</th><th class="right">Moyenne /20</th></tr></thead><tbody>
    ${RUBRIQUES.map(([k, l]) => { const r = b.rub[k]; return `<tr><td class="strong">${l}</td><td class="bul-p">${P[k]} %</td><td class="small">${r.notes.length ? r.notes.map(x => `${esc(x.e.titre)} : ${x.n ? `<b>${f2(r2(x.v20))}</b>${(+x.e.coef || 1) !== 1 ? ` <span class="muted">(coef. ${x.e.coef})</span>` : ''}` : '<span class="muted">non noté</span>'}`).join('<br>') : '<span class="muted">Aucune évaluation pour le moment</span>'}</td><td class="right strong">${f2(r.moy)}</td></tr>`; }).join('')}
    </tbody></table></div>`}
    ${b.moy != null && !b.complet ? `<p class="small muted" style="margin-top:6px">Provisoire : pas encore de note en ${b.manque.map(k => RUB_LIB[k].toLowerCase()).join(' ni en ')}.</p>` : ''}
  </div>`).join('') : '<div class="empty">Aucune formation suivie pour le moment.</div>'}
  <div class="bul-g"><div><div class="small muted">Moyenne générale${B.complet ? '' : ' (provisoire)'}</div><div class="bul-mg">${f2(B.mg)}<small>/20</small></div></div><div>${decision(D, B.complet ? B.mg : null, B.mg != null)}<div class="small muted" style="margin-top:4px">Seuil de validation : ${D.settings.noteMin ?? 10}/20</div></div><div><div class="small muted">Rang général</div><div class="bul-rg">${R ? rangHTML(R.general) : '<span class="muted">—</span>'}</div></div><div><div class="small muted">Assiduité</div><b>${ps.taux == null ? '—' : ps.taux + ' %'}</b></div></div>
  <p class="small muted" style="margin-top:8px">${!R ? 'Classement pas encore publié par la CVPB Académie.' : R.live ? 'Classement en direct, calculé sur les moyennes actuelles. Les apprenants voient la dernière version publiée.' : `Classement publié le ${fDate(String(R.publieLe || '').slice(0, 10))}, calculé sur les moyennes à cette date${B.complet ? '' : ' (encore provisoires)'}.`}</p>
  <p class="small muted" style="margin-top:10px">Moyenne générale = moyenne des formations notées. Document généré par CVPB Académie à partir des notes validées.</p>
  </div>`;
}

// ---------- CLASSEMENT ----------
// Rang = position par moyenne décroissante ; à moyenne égale, même rang (ex aequo) et le suivant saute (1, 2, 2, 4).
// L'étudiant ne reçoit que ses propres notes : son rang lui est donc PUBLIÉ (aca_rangs/{email}) par un responsable pédagogique.
const rangTxt = (r, n) => r == null ? '—' : `${r}${r === 1 ? (S._fem ? 're' : 'er') : 'e'}${n ? ` sur ${n}` : ''}`;
function classer(L) {
  const T = L.filter(x => x.m != null).sort((a, b) => b.m - a.m), out = {};
  T.forEach((x, i) => { const r = i && T[i - 1].m === x.m ? out[T[i - 1].id].rang : i + 1; out[x.id] = { rang: r, total: T.length }; });
  T.forEach(x => out[x.id].exaequo = T.filter(y => y.m === x.m).length > 1);
  return out;
}
function classement(D) {
  if (S._clD === D && S._cl) return S._cl;
  const L = D.apprenants.filter(a => a.surListe && a.statut !== 'Abandon');
  const B = Object.fromEntries(L.map(a => [a.id, bulletinEleve(D, a.id)]));
  const general = classer(L.map(a => ({ id: a.id, m: B[a.id].mg })));
  const formations = {};
  D.formations.forEach(f => { formations[f.id] = classer(L.filter(a => (a.formations || []).includes(f.id)).map(a => ({ id: a.id, m: B[a.id].fs.find(x => x.f.id === f.id)?.b.moy ?? null }))); });
  S._clD = D; S._cl = { general, formations, B };
  return S._cl;
}
// rangs d'un apprenant : en direct pour les responsables, version publiée pour l'étudiant
function rangsDe(D, email) {
  if (isStudent()) { const r = D.rang; return r ? { general: r.general || null, formations: r.formations || {}, publieLe: r.publieLe, live: false } : null; }
  const C = classement(D), fo = {};
  Object.entries(C.formations).forEach(([fid, m]) => { if (m[email]) fo[fid] = m[email]; });
  return { general: C.general[email] || null, formations: fo, live: true };
}
const rangHTML = x => x ? `<b>${rangTxt(x.rang, x.total)}</b>${x.exaequo ? ' <span class="muted small">ex aequo</span>' : ''}` : '<span class="muted">—</span>';
ACT.rangPublier = () => {
  const D = S.D, C = classement(D), ids = Object.keys(C.B), le = new Date().toISOString();
  confirmBox(`Publier le classement de <b>${ids.length} apprenant(s)</b> ? Chacun verra sur son bulletin son rang général et son rang dans chaque formation, calculés sur les moyennes actuelles (certaines sont encore provisoires). Les noms et notes des autres ne sont jamais montrés.`, async () => {
    try {
      await Promise.all(ids.map(id => { const fo = {}; Object.entries(C.formations).forEach(([fid, m]) => { if (m[id]) fo[fid] = m[id]; }); return DB.set('rangs', id, { general: C.general[id] || null, formations: fo, publieLe: le, par: S.user.email }); }));
      toast('Classement publié', 'ok'); rerender();
    } catch (e) { toast('Publication impossible : ' + e.message, 'bad'); }
  }, 'Publier');
};
PAGES.bulletin = D => `<div class="toolbar no-print"><span class="muted">Votre bulletin regroupe toutes vos formations.</span><span class="sp"></span><button class="btn btn-p" data-act="bulImprimer">${IC.check} Imprimer / PDF</button></div>${bulletinHTML(D, S.user.email)}`;
PAGES.bulletins = D => {
  const fids = new Set(myFormations(D).map(f => f.id));
  const L = D.apprenants.filter(a => a.surListe && a.statut !== 'Abandon' && (a.formations || []).some(f => fids.has(f))).sort((a, b) => (a.nom + a.prenoms).localeCompare(b.nom + b.prenoms));
  if (S.bulSel && L.some(a => a.id === S.bulSel)) return `<div class="toolbar no-print"><button class="btn btn-o" data-act="bulRetour">← Tous les bulletins</button><span class="sp"></span><button class="btn btn-p" data-act="bulImprimer">Imprimer / PDF</button></div>${bulletinHTML(D, S.bulSel)}`;
  const q = lower(S.bulQ || '');
  const C = classement(D);
  const rows = L.filter(a => !q || lower(`${a.nom} ${a.prenoms} ${a.matricule}`).includes(q)).map(a => ({ a, B: C.B[a.id] || bulletinEleve(D, a.id), R: C.general[a.id] })).sort((x, y) => (x.R?.rang ?? 1e9) - (y.R?.rang ?? 1e9) || (x.a.nom + x.a.prenoms).localeCompare(y.a.nom + y.a.prenoms));
  return `<div class="toolbar"><input class="inp" id="bulQ" placeholder="Rechercher un apprenant" value="${esc(S.bulQ || '')}" style="max-width:280px"><span class="sp"></span>${PEDAGO.includes(S.role) && !apercuLire() ? `<button class="btn btn-p" data-act="rangPublier">Publier le classement</button>` : ''}<button class="btn btn-o" data-act="bulExport">Exporter (CSV)</button></div>
  <p class="small muted" style="margin:0 0 10px">${(() => { const d = (D.rangs || []).map(r => r.publieLe || '').sort().pop(); return d ? `Dernier classement publié aux apprenants : ${fDate(d.slice(0, 10))}. Republiez-le quand de nouvelles notes sont saisies.` : 'Le classement n\'a pas encore été publié : les apprenants ne voient pas encore leur rang.'; })()}</p>
  <div class="card tbl-wrap"><table><thead><tr><th>Rang</th><th>Apprenant</th><th>Formations</th><th class="right">Moyenne générale</th><th>Décision</th><th></th></tr></thead><tbody>
  ${rows.map(({ a, B, R }) => `<tr><td>${R ? rangHTML(R) : '—'}</td><td><div class="strong">${esc(a.nom)} ${esc(a.prenoms)}</div><div class="small muted">${esc(a.matricule || '')}</div></td><td>${B.fs.length}</td><td class="right">${moyBadge(B.mg)}${B.mg != null && !B.complet ? ' <span class="b b-o">Provisoire</span>' : ''}</td><td>${decision(D, B.complet ? B.mg : null, B.mg != null)}</td><td><button class="btn btn-o btn-s" data-act="bulVoir" data-id="${esc(a.id)}">Voir le bulletin</button></td></tr>`).join('') || '<tr><td colspan="6" class="empty">Aucun apprenant.</td></tr>'}
  </tbody></table></div>`;
};
ACT.bulVoir = d => { S.bulSel = d.id; closeModal?.(); go('bulletins'); render(); window.scrollTo(0, 0); };
ACT.bulRetour = () => { S.bulSel = null; render(); };
ACT.bulImprimer = () => window.print();
ACT.bulExport = () => {
  const D = S.D, fids = new Set(myFormations(D).map(f => f.id));
  const L = D.apprenants.filter(a => a.surListe && a.statut !== 'Abandon' && (a.formations || []).some(f => fids.has(f)));
  const rows = [];
  const C = classement(D);
  L.forEach(a => { const B = bulletinEleve(D, a.id); B.fs.forEach(({ f, b }) => rows.push([a.matricule, `${a.nom} ${a.prenoms}`, f.titre, ...RUBRIQUES.map(([k]) => b.rub[k].moy ?? ''), b.moy ?? '', C.formations[f.id]?.[a.id]?.rang ?? '', b.complet ? 'Définitive' : 'Provisoire', B.mg ?? '', C.general[a.id]?.rang ?? ''])); });
  exportCSV('bulletins_cvpb_academie', ['Matricule', 'Apprenant', 'Formation', 'Théorie /20', 'Pratique /20', 'Projet /20', 'Moyenne formation', 'Rang formation', 'Statut', 'Moyenne générale', 'Rang général'], rows);
};

// Taille de T-shirt : l'étudiant qui a payé son T-shirt choisit sa taille ; modifiable jusqu'à la commande
const TAILLES_TS = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];
function tshirtBloc(D, f) {
  const t = D.tshirt, st = t?.statut || (t?.taille ? 'Choisie' : '');
  if (!f.teeOk) return `<p class="small" style="margin-top:8px">👕 Vous choisirez la taille de votre T-shirt dès qu'il sera payé.</p>`;
  if (st === 'Commandé' || st === 'Remis') return `<div class="alert ok" style="margin-top:10px">${IC.check}<div>Taille <b>${esc(t.taille)}</b> · ${st === 'Remis' ? 'T-shirt remis' : 'commande passée : la taille ne peut plus être modifiée'}.</div></div>`;
  return `<div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--line)"><div class="strong" style="margin-bottom:8px">👕 Ma taille de T-shirt ${t?.taille ? `<span class="b b-v">${esc(t.taille)}</span>` : '<span class="b b-o">À choisir</span>'}</div>
    <div style="display:flex;gap:6px;flex-wrap:wrap">${TAILLES_TS.map(x => `<button class="btn ${t?.taille === x ? 'btn-p' : 'btn-o'} btn-s" data-act="tshirtTaille" data-taille="${x}" style="min-width:52px">${x}</button>`).join('')}</div>
    <p class="small muted" style="margin-top:8px">${t?.taille ? 'Vous pouvez changer de taille jusqu\'à la commande.' : 'Choisissez avec soin : la taille sert à passer la commande.'}</p></div>`;
}
ACT.tshirtTaille = async d => {
  const D = S.D, a = D.apprenants[0]; if (!a?.matricule) return;
  if (D.tshirt && ['Commandé', 'Remis'].includes(D.tshirt.statut)) { toast('Commande déjà passée : la taille ne peut plus être modifiée.', 'bad'); return; }
  const data = { matricule: a.matricule, nom: `${a.nom} ${a.prenoms}`.trim(), email: S.user.email, taille: d.taille, statut: 'Choisie', choisiLe: new Date().toISOString() };
  try { await DB.set('mgr_tshirts', a.matricule, data); D.tshirt = { ...(D.tshirt || {}), ...data }; toast(`Taille ${d.taille} enregistrée ✅`, 'ok'); render(); }
  catch (e) { toast('Enregistrement impossible : ' + e.message, 'bad'); }
};
// v33 · Mes billets : les billets de sortie délivrés par CVPB Manager (Billetterie), en lecture seule pour l'étudiant.
const bilStatut = b => b.annule ? 'Annulé' : b.gratuit ? 'Gratuit' : (+b.paye || 0) >= (+b.montantDu || 0) && (+b.montantDu || 0) > 0 ? 'Payé' : (+b.paye || 0) > 0 ? 'Partiel' : 'À payer';
const bilCls = { 'Payé': 'b-v', 'Gratuit': 'b-v', 'Partiel': 'b-o', 'À payer': 'b-r', 'Annulé': 'b-g' };
PAGES.mesbillets = D => {
  const L = (D.billets || []).slice().sort((a, b) => String(b.num || '').localeCompare(String(a.num || ''))), cfg = D.billetterie || {};
  const evt = cfg.nom || 'Beach Party 3';
  const info = (cfg.date || cfg.lieu) ? `<p class="small muted" style="margin:0 0 14px">${cfg.date ? 'Date : ' + esc(fDate(cfg.date)) : ''}${cfg.date && cfg.lieu ? ' — ' : ''}${cfg.lieu ? 'Lieu : ' + esc(cfg.lieu) : ''}</p>` : `<p class="small muted" style="margin:0 0 14px">La date et le lieu seront communiqués par le bureau.</p>`;
  if (!L.length) return `<div class="card"><div class="card-h"><h3>${esc(evt)}</h3></div><div class="card-b">${info}${empty("Vous n'avez pas encore de billet. Rapprochez-vous de la Responsable des encaissements pour en obtenir un.", IC.star)}</div></div>`;
  return L.map(b => {
    const st = bilStatut(b), reste = b.gratuit || b.annule ? 0 : Math.max(0, (+b.montantDu || 0) - (+b.paye || 0));
    return `<div class="card bil" style="margin-bottom:16px"><div class="card-h"><h3>${esc(evt)}</h3><span class="b ${bilCls[st]}">${st}</span></div><div class="card-b">${info}
      <div class="bil-num">${esc(b.num || b.id)}</div>
      <div class="grid g3" style="margin:12px 0">${kpi(IC.money, 'v1', b.gratuit ? 'Gratuit' : money(b.montantDu), 'Montant du billet')}${kpi(IC.check, 'v2', b.gratuit ? '—' : money(b.paye), 'Déjà réglé')}${kpi(IC.alert, reste ? 'v3' : 'v2', money(reste), 'Reste à payer')}</div>
      ${b.gratuit ? `<p class="small muted" style="margin:0">Participation gratuite${b.motifTarif ? ' : ' + esc(b.motifTarif) : ''}.</p>` : b.motifTarif ? `<p class="small muted" style="margin:0">${esc(b.motifTarif)}</p>` : ''}
      ${b.annule ? `<div class="alert info" style="margin-top:10px">${IC.info}<div>Ce billet est annulé${b.motifAnnul ? ' : ' + esc(b.motifAnnul) : ''}.</div></div>` : reste ? `<div class="alert info" style="margin-top:10px">${IC.info}<div>Règlement à faire auprès de la Responsable des encaissements. Il apparaîtra ici dès qu'il est enregistré.</div></div>` : ''}
      ${b.entre ? `<p class="small muted" style="margin:10px 0 0">Entrée enregistrée le ${esc(fShort(b.entreLe))}.</p>` : ''}
    </div></div>`;
  }).join('') + `<p class="small muted">Présentez ce numéro à l'entrée. Cette page est en lecture seule : le billet est géré par la Responsable des encaissements.</p>`;
};
PAGES.mespaiements = D => {
  const me = S.user.email, st = D.settings, f = finance(D, me);
  return `<div class="grid g3" style="margin-bottom:16px">${kpi(IC.money, 'v2', money(f.total), 'Total versé')}${kpi(IC.chart, 'v1', money(f.du), 'Dû à ce jour')}${kpi(IC.alert, f.reste ? 'v3' : 'v2', money(f.reste), 'Reste à payer')}</div>
  ${f.red.actif ? `<div class="alert info" style="margin-bottom:16px">${IC.info}<div><b>Réduction accordée : ${f.red.type === 'pct' ? f.red.valeur + ' %' : money(f.red.valeur)}</b> ${f.red.cible === 'tout' ? 'sur vos mensualités et votre T-shirt' : f.red.cible === 'tshirt' ? 'sur votre T-shirt' : 'sur chaque mensualité'}${f.red.motif ? ` · ${esc(f.red.motif)}` : ''}.<div class="small">${f.red.mens ? `Votre mensualité est de <b>${money(f.M)}</b> au lieu de ${money(st.mensualite)}.` : ''} ${f.red.tee ? `Votre T-shirt est à <b>${money(f.T)}</b> au lieu de ${money(st.teeshirt)}.` : ''} Les montants ci-dessous en tiennent compte.</div></div></div>` : ''}
  <div class="grid g2"><div class="card"><div class="card-h"><h3>T-shirt CVPB</h3>${f.teeOk ? '<span class="b b-v">Soldé</span>' : '<span class="b b-r">Non soldé</span>'}</div><div class="card-b"><div style="display:flex;justify-content:space-between;margin-bottom:6px"><span>${money(Math.min(f.tee, f.T))} payé</span><span class="muted">sur ${money(f.T)}${f.red.tee ? ` <s>${money(st.teeshirt)}</s>` : ''}</span></div>${prog(f.T ? f.tee / f.T * 100 : 100)}<p class="small muted" style="margin-top:8px">Obligatoire, payable en une seule fois (compris dans l'inscription).</p>${tshirtBloc(D, f)}</div></div>
  <div class="card"><div class="card-h"><h3>Cotisations mensuelles</h3><span class="small muted">${money(f.M)} / mois${f.red.mens ? ` <s>${money(st.mensualite)}</s>` : ''}</span></div>${f.parMois.map(m => `<div class="list-i"><div style="flex:1"><div class="t" style="text-transform:capitalize">${m.code} · ${fMois(m.mois)}</div>${prog(m.paye / m.du * 100)}</div><div class="right"><b>${money(m.paye)}</b><div>${m.reste ? `<span class="b ${m.paye ? 'b-o' : 'b-r'}">Reste ${money(m.reste)}</span>` : '<span class="b b-v">Soldé</span>'}</div></div></div>`).join('') || empty('Aucune cotisation due pour le moment.')}${f.avance ? `<div class="list-i"><div style="flex:1" class="small">Payé d'avance pour les mois suivants</div><b>${money(f.avance)}</b></div>` : ''}</div></div>
  ${(() => { const x = echeancier(D, f); if (!x) return ''; return `<div class="card" style="margin-top:16px"><div class="card-h"><h3>Mon échéancier</h3><span class="small muted">Le ${x.jour} de chaque mois</span></div><div class="card-b"><p class="small muted" style="margin:0 0 10px">Chaque mensualité est due le jour anniversaire de votre inscription (${fShort(x.ancre)}). Vous avez ${ECH_DELAI} jours après l'échéance pour la régler. Dû à ce jour : <b>${money(x.duJour)}</b>.</p></div><div class="tbl-wrap"><table><thead><tr><th>Mois</th><th>Échéance</th><th class="right">Reste</th><th>État</th></tr></thead><tbody>${x.liste.map(m => `<tr><td style="text-transform:capitalize">${fMois(m.mois)}</td><td>${fShort(m.date)}</td><td class="right">${m.reste ? money(m.reste) : '—'}</td><td><span class="b ${ECH_ETAT[m.etat][1]}">${ECH_ETAT[m.etat][0]}</span>${m.etat === 'delai' ? `<div class="small muted">avant le ${fShort(m.limite)}</div>` : ''}</td></tr>`).join('')}</tbody></table></div></div>`; })()}
  <div class="card" style="margin-top:16px"><div class="card-h"><h3>Historique de mes paiements</h3></div><div class="tbl-wrap"><table><thead><tr><th>Date</th><th>Objet</th><th>Mode</th><th class="right">Montant</th></tr></thead><tbody>${f.encs.map(p => `<tr><td>${fShort(p.date)}</td><td>${esc(p.nature || '')}${p.num ? `<div class="small muted">${esc(p.num)}</div>` : ''}</td><td>${esc(p.mode || '')}</td><td class="right strong">${money(p.montant)}</td></tr>`).join('') || '<tr><td colspan="4" class="center muted">Aucun paiement enregistré</td></tr>'}</tbody></table></div></div>
  <p class="small muted" style="margin-top:12px">Les cotisations sont affectées au plus ancien mois non soldé. En cas d'erreur, signalez-la à la Responsable des encaissements.</p>`;
};
PAGES.discipline = D => {
  const l = D.sanctions.slice().sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  return `${l.some(s => s.statut === 'Active') ? '' : `<div class="alert ok">${IC.ok}<div>Aucune sanction en cours. Continuez ainsi !</div></div>`}<div class="card">${l.map(s => `<div class="list-i"><div class="ic" style="background:var(--rouge-l);color:var(--rouge)">${IC.gavel}</div><div style="flex:1"><div class="t">${esc(s.type)} <span class="b ${s.statut === 'Active' ? 'b-r' : 'b-g'}">${esc(s.statut)}</span></div><div class="small">${esc(s.motif)}</div>${s.mesure ? `<div class="small muted">Mesure : ${esc(s.mesure)}</div>` : ''}<div class="small muted">${fDate(s.date)}</div></div></div>`).join('') || empty('Aucune sanction dans votre dossier.', IC.ok)}</div>`;
};

// ---------- UTILISATEURS & ACCÈS ----------
// v33 · Équipe du pôle académique (lecture seule) : qui fait quoi, d'après les fonctions saisies dans CVPB Manager.
PAGES.equipe = D => {
  const val = new Set(D.settings.valideurs || []), actifs = D.users.filter(u => u.actif !== false);
  const forms = u => D.formations.filter(f => lower(f.formateurEmail) === lower(u.id) || (f.formateurs || []).includes(u.id));
  const ligne = (u, titre) => { const fs = forms(u), r = acaRole(u); return `<div class="prow"><span class="pwho"><span class="avatar sm" aria-hidden="true">${esc((u.nom || '?').split(/\s+/).map(x => x[0]).slice(0, 2).join('').toUpperCase())}</span><span class="ptx"><b>${esc(u.nom)}</b><span class="small muted">${esc(titre)}</span>${fs.length ? `<span class="small muted">Formation(s) : ${esc(fs.map(f => f.titre).join(' · '))}</span>` : ''}</span></span><span class="prow-r">${val.has(u.id) ? '<span class="b b-v">Valide les séances</span>' : ''}${r ? `<span class="b b-p">${esc(ROLES[r])}</span>` : ''}</span></div>`; };
  const vus = new Set(), blocs = GROUPES_POLE.map(([g, lab]) => {
    const L = actifs.map(u => ({ u, F: fonctAca(u).filter(f => f.g === g) })).filter(x => x.F.length);
    L.forEach(x => vus.add(x.u.id));
    return L.length ? `<div class="card" style="margin-bottom:16px"><div class="card-h"><h3>${lab}</h3><span class="small muted">${L.length}</span></div><div class="card-b">${L.map(({ u, F }) => ligne(u, F[0].t)).join('')}</div></div>` : '';
  });
  // Comptes « pédagogie » sans fonction renseignée : listés à part pour que la Présidence complète leurs fonctions dans CVPB Manager
  const sans = actifs.filter(u => !vus.has(u.id) && acaRoles(u).some(r => ['formateur', 'resp_formation', 'resp_suivi'].includes(r)));
  const bureau = actifs.filter(u => !vus.has(u.id) && !sans.includes(u) && acaRole(u));
  return `<div class="alert info">${IC.info}<div>Cette page se lit seule : l'équipe est celle de <b>CVPB Manager</b> (fonctions de chaque compte). Pour changer une fonction, passez par CVPB Manager (Organigramme / Administration).</div></div>
  <div class="grid g3" style="margin:16px 0">${kpi(IC.users, 'v1', vus.size, 'Dans le pôle académique')}${kpi(IC.check, 'v2', val.size, 'Valideurs de séances désignés')}${kpi(IC.book, 'v3', D.formations.length, 'Formations')}</div>
  ${blocs.join('') || empty("Aucune fonction du pôle académique n'est encore renseignée sur les comptes CVPB Manager.", IC.users)}
  ${sans.length ? `<div class="card" style="margin-bottom:16px"><div class="card-h"><h3>Fonction à renseigner</h3><span class="small muted">${sans.length}</span></div><div class="card-b"><p class="small muted" style="margin:0 0 8px">Ces comptes ont un accès pédagogique mais aucune fonction du pôle dans CVPB Manager.</p>${sans.map(u => ligne(u, 'Fonction non renseignée')).join('')}</div></div>` : ''}
  ${bureau.length ? `<div class="card"><div class="card-h"><h3>Bureau et finances (accès Académie)</h3><span class="small muted">${bureau.length}</span></div><div class="card-b">${bureau.map(u => ligne(u, ROLES[acaRole(u)])).join('')}</div></div>` : ''}`;
};
PAGES.utilisateurs = D => {
  const staff = D.users.map(u => ({ u, r: acaRole(u) })).filter(x => x.r).sort((a, b) => ROLE_PRIO.indexOf(a.r) - ROLE_PRIO.indexOf(b.r));
  const nbSg = staff.filter(x => x.r === 'sg').length;
  return `<div class="alert info">${IC.info}<div>Les comptes du personnel sont ceux de <b>CVPB Manager</b> : on les crée et on les modifie dans CVPB Manager (Organigramme / Administration). L'Académie lit automatiquement le rôle de chacun.${nbSg !== 3 ? `<br><b>À vérifier :</b> ${nbSg} secrétaire(s) général(aux) actif(s) sur 3 prévus.` : ''}</div></div>
  <div class="card tbl-wrap"><table><thead><tr><th>Nom</th><th>E-mail</th><th>Fonction</th><th>Rôle(s) CVPB Manager</th><th>Accès Académie</th></tr></thead><tbody>${staff.map(({ u, r }) => `<tr><td class="strong">${esc(u.nom)}</td><td class="small">${esc(u.id)}</td><td class="small">${esc(titreAca(u) || '—')}</td><td class="small">${esc([u.role, ...(u.rolesSup || [])].join(', '))}</td><td><span class="b b-p">${esc(ROLES[r])}</span></td></tr>`).join('') || `<tr><td colspan="5">${empty('Aucun compte avec un rôle Académie.')}</td></tr>`}</tbody></table></div>
  <div class="card" style="margin-top:16px"><div class="card-h"><h3>Correspondance des rôles</h3></div><div class="tbl-wrap"><table><thead><tr><th>Rôle CVPB Manager</th><th>Espace Académie</th></tr></thead><tbody>${Object.entries(ROLE_MAP).map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(ROLES[v])}</td></tr>`).join('')}<tr><td>Étudiant « Actif » de la liste etudiants, rattaché à un e-mail UVCI</td><td>${ROLES.etudiant}</td></tr><tr><td class="muted">tuteur, délégué, membre d'équipe…</td><td class="muted">Pas d'accès</td></tr></tbody></table></div></div>
  <div class="card" style="margin-top:16px"><div class="card-h"><h3>Matrice des droits</h3></div><div class="tbl-wrap"><table><thead><tr><th>Rôle</th><th>Peut modifier</th><th>Consultation</th></tr></thead><tbody>${Object.keys(ROLES).map(r => `<tr><td class="strong">${ROLES[r]}</td><td class="small">${(EDIT[r] || []).map(p => PAGE_META[p][0]).join(', ') || '—'}</td><td class="small">${(NAV[r] || []).filter(p => !p.startsWith('|') && !(EDIT[r] || []).includes(p)).map(p => PAGE_META[p][0]).join(', ')}</td></tr>`).join('')}</tbody></table></div></div>`;
};

// ---------- PARAMÈTRES ----------
PAGES.parametres = D => {
  const st = D.settings;
  return `${roBanner()}<div class="card" style="max-width:720px"><div class="card-h"><h3>Paramètres de l'année académique</h3></div><div class="card-b">
  <div class="alert info">${IC.info}<div>Le T-shirt, la cotisation et les mois doivent être <b>identiques à ceux de CVPB Manager</b>, sinon le reste à payer affiché aux étudiants sera différent.</div></div>
  <div class="grid g2">${[['Année académique', st.annee], ['Prix du T-shirt', money(st.teeshirt)], ['Cotisation mensuelle', money(st.mensualite)], ['Premier mois (M1)', fMois(st.moisDebut)], ['Dernier mois', fMois(st.moisFin)], ['Bulletin (théorie / pratique / projet)', `${poidsBulletin(st).theorie} % / ${poidsBulletin(st).pratique} % / ${poidsBulletin(st).projet} %`], ['Seuil d\'assiduité', st.seuilAssiduite + ' %'], ['Moyenne minimale', st.noteMin + '/20'], ['Certificat : assiduité minimale', certifSeuil(st) == null ? 'À définir' : certifSeuil(st) + ' %'], ['Valideur(s) des séances Académie', (st.valideurs || []).map(e => (D.users.find(u => u.id === e) || {}).nom || e).join(', ') || 'Président uniquement'], ['Valideur(s) des séances de tutorat', (st.valideursTutorat || []).map(e => (D.users.find(u => u.id === e) || {}).nom || e).join(', ') || 'Président uniquement']].map(([l, v]) => `<div><div class="small muted">${l}</div><div class="strong" style="text-transform:capitalize">${esc(v)}</div></div>`).join('')}</div>
  ${can('parametres') ? `<button class="btn btn-p" style="margin-top:18px" data-act="paramForm">${IC.edit} Modifier</button>` : ''}</div></div>
  ${DEMO && can('parametres') ? `<div class="card" style="max-width:720px;margin-top:16px"><div class="card-h"><h3>Mode démonstration</h3></div><div class="card-b"><p class="small muted" style="margin-bottom:10px">Les données de démonstration sont stockées sur cet appareil uniquement.</p><button class="btn btn-d" data-act="demoReset">Réinitialiser les données de démo</button></div></div>` : ''}`;
};
ACT.paramForm = () => formModal({
  title: 'Paramètres', values: S.D.settings,
  fields: [{ k: 'annee', label: 'Année académique', req: true, ph: '2026-2027' }, { k: 'teeshirt', label: 'Prix du T-shirt (FCFA)', type: 'number', req: true, half: true }, { k: 'mensualite', label: 'Cotisation mensuelle (FCFA)', type: 'number', req: true, half: true }, { k: 'moisDebut', label: 'Premier mois de cotisation (M1)', type: 'month', req: true, half: true }, { k: 'moisFin', label: 'Dernier mois de cotisation', type: 'month', req: true, half: true }, { k: 'seuilAssiduite', label: 'Seuil d\'assiduité (%)', type: 'number', min: 0, max: 100, req: true, half: true }, { k: 'noteMin', label: 'Moyenne minimale (/20)', type: 'number', min: 0, max: 20, req: true, half: true }, { k: 'poidsTheorie', label: 'Bulletin : théorie (%)', type: 'number', min: 0, max: 100, req: true, half: true }, { k: 'poidsPratique', label: 'Bulletin : exercices pratiques (%)', type: 'number', min: 0, max: 100, req: true, half: true }, { k: 'poidsProjet', label: 'Bulletin : projet de fin de formation (%)', type: 'number', min: 0, max: 100, req: true, half: true }, { k: 'certifAssiduite', label: 'Certificat : assiduité minimale (%)', type: 'number', min: 1, max: 100, half: true, hint: 'À fixer par la Présidence. Tant qu\'il est vide, personne n\'est éligible. La moyenne minimale est celle du champ « Moyenne minimale ».' }, { k: 'valideurs', label: 'Qui valide les séances de l\'Académie programmées dans CVPB Manager ?', type: 'checks', options: S.D.users.filter(u => acaRole(u) && acaRole(u) !== 'president').map(u => [u.id, `${u.nom} (${ROLES[acaRole(u)]})`]), hint: 'Le Président peut toujours valider. Les activités de la communauté sont validées par le Président.' }, { k: 'valideursTutorat', label: 'Qui valide les séances de tutorat programmées dans CVPB Manager ?', type: 'checks', options: S.D.users.filter(u => acaRole(u) && acaRole(u) !== 'president').map(u => [u.id, `${u.nom} (${ROLES[acaRole(u)]})`]) }],
  onSubmit: async v => { if (+v.poidsTheorie + +v.poidsPratique + +v.poidsProjet !== 100) { toast('Les trois pourcentages du bulletin doivent faire 100 %.', 'bad'); return false; } await DB.set('settings', 'general', v); toast('Paramètres enregistrés', 'ok'); rerender(); }
});
ACT.demoReset = () => confirmBox('Remettre les données de démonstration à zéro ?', async () => { DemoDB.reset(); localStorage.removeItem(readKey()); rerender(); });

// ============================================================
// 8 bis. VALIDATION DES SÉANCES · INFORMATIONS · QUIZ & ÉVALUATIONS
// ============================================================

// ---------- VALIDATION DES SÉANCES (programme CVPB Manager) ----------
PAGES.validations = D => {
  const t = TODAY(), tab = S.valTab || 'avalider';
  const L = (D.mgrProgramme || []).filter(p => TYPES_PROG.includes(p.type) && p.date && p.date >= t && p.statut !== 'Tenue')
    .map(p => ({ p, v: validationDe(D, p.id) })).sort((a, b) => (a.p.date + (a.p.hDebut || '')).localeCompare(b.p.date + (b.p.hDebut || '')));
  const aValider = L.filter(x => !x.v || (x.v.statut === 'Validée' && (x.v.date !== x.p.date || (x.v.hDebut || '') !== (x.p.hDebut || ''))));
  const list = tab === 'avalider' ? aValider : L.filter(x => x.v);
  const fNom = code => ((D.mgrFormations || []).find(f => (f.code || f.id) === code) || {}).intitule || code || '';
  const vals = (D.settings.valideurs || []).map(e => (D.users.find(u => u.id === e) || {}).nom || e);
  const valsT = (D.settings.valideursTutorat || []).map(e => (D.users.find(u => u.id === e) || {}).nom || e);
  return `<div class="alert info">${IC.info}<div>Les séances programmées dans <b>CVPB Manager</b> n'apparaissent aux apprenants (calendrier + notification) <b>qu'une fois validées ici</b>.<br>Séances de l'Académie : ${vals.length ? '<b>' + vals.map(esc).join(', ') + '</b> et le Président' : 'le Président (désignez le valideur dans Paramètres)'} · Tutorat : ${valsT.length ? '<b>' + valsT.map(esc).join(', ') + '</b> et le Président' : 'le Président (désignez le valideur dans Paramètres)'} · Activités de la communauté : le Président.</div></div>
  <div class="toolbar"><div class="tabs" style="margin:0"><button class="${tab === 'avalider' ? 'on' : ''}" data-act="valTab" data-t="avalider">À valider (${aValider.length})</button><button class="${tab === 'traitees' ? 'on' : ''}" data-act="valTab" data-t="traitees">Traitées</button></div></div>
  <div class="card">${list.map(({ p, v }) => {
    const modif = v && v.statut === 'Validée' && (v.date !== p.date || (v.hDebut || '') !== (p.hDebut || ''));
    const ok = peutValider(p.type);
    return `<div class="list-i"><div class="date-box"><b>${toD(p.date).getDate()}</b><small>${toD(p.date).toLocaleDateString('fr-FR', { month: 'short' })}</small></div><div style="flex:1;min-width:0"><div class="t">${esc(p.titre || fNom(p.formation) || 'Séance')}</div>
      <div class="small muted">${p.type === 'communaute' ? 'Communauté' : p.type === 'tutorat' ? 'Tutorat · ' + esc(specsProg(p).map(codeSpec).join(' + ') + ' ' + (p.niveau || '')) : 'Académie · ' + esc(fNom(p.formation))} · ${esc([p.hDebut, p.hFin].filter(Boolean).join(' – '))}${p.lieu ? ' · ' + esc(p.lieu) : ''}</div>
      <div style="margin-top:4px">${p.statut === 'Annulée' ? '<span class="b b-r">Annulée dans CVPB Manager</span> ' : ''}${!v ? '<span class="b b-o">À valider</span>' : modif ? '<span class="b b-o">Modifiée depuis la validation</span>' : v.statut === 'Validée' ? `<span class="b b-v">Validée par ${esc(v.parNom || '')}</span>` : `<span class="b b-r">Refusée : ${esc(v.motif || '')}</span>`}</div></div>
      ${ok ? `<div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">${!v || modif || v.statut !== 'Validée' ? `<button class="btn btn-g btn-s" data-act="valOk" data-id="${esc(p.id)}">${IC.ok} Valider</button>` : ''}${!v || v.statut === 'Validée' ? `<button class="btn btn-o btn-s" data-act="valNon" data-id="${esc(p.id)}">Refuser</button>` : ''}</div>` : ''}</div>`;
  }).join('') || empty(tab === 'avalider' ? 'Aucune séance en attente de validation.' : 'Aucune séance traitée.', IC.ok)}</div>`;
};
ACT.valTab = d => { S.valTab = d.t; render(); };
ACT.valOk = async d => {
  const p = S.D.mgrProgramme.find(x => x.id === d.id); if (!p) return;
  try { await DB.set('validations', p.id, { statut: 'Validée', type: p.type, date: p.date, hDebut: p.hDebut || '', par: S.user.email, parNom: S.user.nom, le: new Date().toISOString(), motif: '' }); toast('Séance validée : les apprenants concernés sont notifiés', 'ok'); rerender(); }
  catch (e) { toast(e.message, 'bad'); }
};
ACT.valNon = d => {
  const p = S.D.mgrProgramme.find(x => x.id === d.id); if (!p) return;
  formModal({ title: 'Refuser la séance', ok: 'Refuser', fields: [{ k: 'motif', label: 'Motif (communiqué au programmateur)', type: 'textarea', req: true }],
    onSubmit: async v => { await DB.set('validations', p.id, { statut: 'Refusée', type: p.type, date: p.date, hDebut: p.hDebut || '', par: S.user.email, parNom: S.user.nom, le: new Date().toISOString(), motif: v.motif }); toast('Séance refusée'); rerender(); } });
};

// ---------- INFORMATIONS (commission Communication) ----------
const INFO_CATS = ['Annonce', 'Événement', 'Opportunité (stage, emploi, bourse)', 'Rappel', 'Résultats', 'Vie de la communauté'];
function infoPourMoi(D, i) {
  if (!i.cible || i.cible === 'Tous') return true;
  const a = D.apprenants[0]; return !!a && a.niveau === i.cible;
}
PAGES.informations = D => {
  const cat = S.infCat || '', edit = peutInfo();
  const L = (D.infos || []).filter(i => (edit || !isStudent() || infoPourMoi(D, i)) && (!cat || i.categorie === cat))
    .sort((a, b) => (b.epingle ? 1 : 0) - (a.epingle ? 1 : 0) || (b.date || '').localeCompare(a.date || ''));
  setTimeout(() => markRead(L.slice(0, 30).map(i => 'inf_' + i.id)), 1500);
  return `${edit ? '' : ''}<div class="toolbar"><select class="inp" style="max-width:260px" id="infCat"><option value="">Toutes les catégories</option>${INFO_CATS.map(c => `<option ${c === cat ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select><span class="sp"></span>${edit ? `<button class="btn btn-p" data-act="infoForm">${IC.plus} Publier une information</button>` : ''}</div>
  ${edit ? `<div class="alert info">${IC.info}<div>Espace géré par la <b>commission Communication</b> (membres et responsables désignés dans CVPB Manager) et la Présidence. Chaque publication est notifiée aux apprenants ciblés.</div></div>` : ''}
  ${L.map(i => `<div class="card" style="margin-bottom:14px"><div class="card-b">
    <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:8px">${i.epingle ? '<span class="b b-r">📌 Épinglé</span>' : ''}<span class="b b-p">${esc(i.categorie || 'Annonce')}</span>${i.cible && i.cible !== 'Tous' ? `<span class="b b-b">${esc(i.cible)}</span>` : ''}<span class="small muted" style="margin-left:auto">${fDT(i.date)} · ${esc(i.auteurNom || '')}</span></div>
    <h3 style="font-size:16px;margin-bottom:6px">${esc(i.titre)}</h3>
    <div style="white-space:pre-line;color:var(--ink-2)">${esc(i.contenu)}</div>
    ${i.lien ? `<a class="btn btn-o btn-s" style="margin-top:12px" href="${esc(i.lien)}" target="_blank" rel="noopener">${IC.send} Ouvrir le lien</a>` : ''}
    ${edit ? `<div style="display:flex;gap:6px;margin-top:12px;justify-content:flex-end"><button class="btn btn-o btn-s" data-act="infoForm" data-id="${esc(i.id)}">${IC.edit} Modifier</button><button class="btn btn-d btn-s" data-act="infoDel" data-id="${esc(i.id)}">${IC.trash}</button></div>` : ''}
  </div></div>`).join('') || `<div class="card">${empty('Aucune information publiée pour le moment.', IC.mega)}</div>`}`;
};
document.addEventListener('change', e => { if (e.target.id === 'infCat') { S.infCat = e.target.value; render(); } });
ACT.infoForm = d => {
  const i = d.id ? S.D.infos.find(x => x.id === d.id) : { categorie: 'Annonce', cible: 'Tous', epingle: 'non' };
  formModal({
    title: d.id ? 'Modifier l\'information' : 'Publier une information', ok: d.id ? 'Enregistrer' : 'Publier', values: { ...i, epingle: i.epingle === true || i.epingle === 'oui' ? 'oui' : 'non' },
    fields: [{ k: 'titre', label: 'Titre', req: true }, { k: 'categorie', label: 'Catégorie', type: 'select', options: INFO_CATS, empty: false, half: true }, { k: 'cible', label: 'Public', type: 'select', options: ['Tous', ...NIVEAUX], empty: false, half: true }, { k: 'contenu', label: 'Message', type: 'textarea', rows: 6, req: true }, { k: 'lien', label: 'Lien (affiche, formulaire, Drive…) facultatif', type: 'url', ph: 'https://' }, { k: 'epingle', label: 'Épingler en haut', type: 'select', options: [['non', 'Non'], ['oui', 'Oui']], empty: false }],
    onSubmit: async v => {
      const data = { ...v, epingle: v.epingle === 'oui', majLe: new Date().toISOString() };
      if (d.id) await DB.update('infos', d.id, data);
      else await DB.add('infos', { ...data, date: new Date().toISOString(), auteur: S.user.email, auteurNom: S.user.nom });
      toast(d.id ? 'Information modifiée' : 'Information publiée et notifiée', 'ok'); rerender();
    }
  });
};
ACT.infoDel = d => confirmBox('Supprimer cette information ?', async () => { await DB.remove('infos', d.id); toast('Information supprimée'); rerender(); }, 'Supprimer');

// ---------- QUIZ & ÉVALUATIONS EN LIGNE ----------
// Types : qcm (1 bonne réponse), multi (plusieurs), vf (vrai/faux), trou (texte à trous {{réponse|variante}}),
//         courte (réponse rédigée, corrigée par le formateur), lien (devoir rendu par lien Drive, corrigé par le formateur).
// Les bonnes réponses sont stockées À PART (quiz_cles) : les apprenants n'y ont accès qu'après publication du corrigé.
const Q_TYPES = { qcm: 'QCM (une bonne réponse)', multi: 'Choix multiples (plusieurs bonnes réponses)', vf: 'Vrai / Faux', trou: 'Texte à trous', courte: 'Réponse rédigée (correction manuelle)', lien: 'Devoir à rendre par lien (correction manuelle)' };
const normRep = x => String(x ?? '').trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ');
const repId = (qid, email) => `${qid}_${String(email).replace(/[^a-z0-9]/gi, '_')}`;
function corrigerQuiz(q, cle, rep) {
  let pts = 0, max = 0, manuel = false; const det = [];
  (q.questions || []).forEach((x, i) => {
    const p = +x.points || 1, k = cle?.cles?.[i], r = rep?.reponses?.[i]; max += p; let g = 0;
    if (x.type === 'qcm' || x.type === 'vf') g = r != null && r !== '' && String(r) === String(k) ? p : 0;
    else if (x.type === 'multi') { const a = [...(r || [])].map(String).sort().join(','), b = [...(k || [])].map(String).sort().join(','); g = a && a === b ? p : 0; }
    else if (x.type === 'trou') { const bl = k || []; const ok = bl.filter((alts, j) => alts.map(normRep).includes(normRep(r?.[j]))).length; g = bl.length ? p * ok / bl.length : 0; }
    else { const m = rep?.manuel?.[i]; if (m == null || m === '') { manuel = true; g = null; } else g = Math.min(p, Math.max(0, +m)); }
    det.push(g); if (g != null) pts += g;
  });
  return { pts: Math.round(pts * 100) / 100, max, note20: max ? Math.round(pts / max * 2000) / 100 : 0, manuel, det };
}
// Les quiz deviennent des « exercices » de la formation : leurs notes comptent dans les moyennes.
function fusionQuiz(D, moi) {
  const notifs = [];
  (D.quiz || []).filter(q => q.publie).forEach(q => {
    const eid = 'quiz_' + q.id, cle = (D.cles || []).find(c => c.id === q.id);
    D.exercices.push({ id: eid, formationId: q.formationId, titre: q.titre, type: 'Évaluation en ligne', date: q.limite || (q.publieLe || '').slice(0, 10) || TODAY(), bareme: 20, coef: +q.coef || 1, rubrique: q.rubrique || 'theorie', source: 'quiz', quizId: q.id });
    if (cle && (cle.corrigePublie || !isStudent())) (D.reponses || []).filter(r => r.quizId === q.id && repRendue(q, r)).forEach(r => {
      const c = corrigerQuiz(q, cle, r); if (c.manuel) return;
      D.notes.push({ id: 'qn_' + r.id, exerciceId: eid, formationId: q.formationId, email: r.email, note: c.note20, commentaire: 'Évaluation en ligne', source: 'quiz' });
    });
    if (moi) {
      const a = D.apprenants[0];
      if (!a || !(a.formations || []).includes(q.formationId)) return;
      notifs.push({ id: 'qz_' + q.id, local: true, dest: moi, cat: 'quiz', titre: 'Nouvelle évaluation en ligne', message: `${fName(D, q.formationId)} — « ${q.titre} »${q.limite ? ' · à rendre avant le ' + fDate(q.limite) : ''}.`, date: q.publieLe || '' });
      if (cle?.corrigePublie) notifs.push({ id: 'qr_' + q.id, local: true, dest: moi, cat: 'note', titre: 'Résultats disponibles', message: `« ${q.titre} » : correction et note publiées.`, date: cle.publieLe || '' });
    }
  });
  return notifs;
}

// --- Espace formateur
PAGES.quiz = D => {
  const fids = myFormations(D).filter(f => f.source !== 'mgr').map(f => f.id);
  const L = (D.quiz || []).filter(q => fids.includes(q.formationId) && (!S.fSel || q.formationId === S.fSel)).sort((a, b) => (b.creeLe || '').localeCompare(a.creeLe || ''));
  return `${roBanner()}<div class="alert info">${IC.info}<div>Créez des <b>QCM</b>, <b>vrai/faux</b>, <b>textes à trous</b>, <b>questions rédigées</b> ou des <b>devoirs à rendre par lien</b>. La correction est automatique (sauf rédaction et devoirs). Les apprenants voient leur note quand vous publiez le corrigé ; elle compte alors dans leur moyenne.</div></div>
  <div class="toolbar">${formationFilter(D)}<span class="sp"></span>${can('quiz') ? `<button class="btn btn-p" data-act="quizEdit">${IC.plus} Nouvelle évaluation</button>` : ''}</div>
  <div class="grid g2">${L.map(q => {
    const ins = enrolled(D, q.formationId), reps = (D.reponses || []).filter(r => r.quizId === q.id), cle = (D.cles || []).find(c => c.id === q.id);
    const cs = reps.map(r => corrigerQuiz(q, cle, r)), aCorr = cs.filter(c => c.manuel).length, notes = cs.filter(c => !c.manuel).map(c => c.note20);
    const moy = notes.length ? (sum(notes, x => x) / notes.length).toFixed(2) : '—';
    return `<div class="card"><div class="card-b"><div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">${q.publie ? (q.cloture ? '<span class="b b-g">Clôturée</span>' : '<span class="b b-v">Ouverte aux apprenants</span>') : '<span class="b b-o">Brouillon</span>'}${cle?.corrigePublie ? '<span class="b b-b">Corrigé publié</span>' : ''}${aCorr ? `<span class="b b-r">${aCorr} à corriger</span>` : ''}</div>
      <h3 style="font-size:15px">${esc(q.titre)}</h3><div class="small muted">${esc(fName(D, q.formationId))} · ${(q.questions || []).length} question(s)${q.duree ? ' · ' + q.duree + ' min' : ''}${q.limite ? ' · avant le ' + fShort(q.limite) : ''} · coef. ${esc(q.coef || 1)}</div>
      <div style="display:flex;gap:16px;margin-top:10px"><div><b>${reps.length}/${ins.length}</b><div class="small muted">réponses</div></div><div><b>${moy}</b><div class="small muted">moyenne /20</div></div></div></div>
      ${can('quiz') ? `<div style="display:flex;gap:6px;flex-wrap:wrap;padding:12px 18px;border-top:1px solid var(--line)">
        <button class="btn btn-o btn-s" data-act="quizRes" data-id="${q.id}">${IC.chart} Résultats</button>
        ${!reps.length ? `<button class="btn btn-o btn-s" data-act="quizEdit" data-id="${q.id}">${IC.edit} Modifier</button>` : ''}
        ${!q.publie ? `<button class="btn btn-g btn-s" data-act="quizPub" data-id="${q.id}">${IC.send} Publier</button>` : !q.cloture ? `<button class="btn btn-o btn-s" data-act="quizClose" data-id="${q.id}">Clôturer</button>` : ''}
        ${q.publie && !cle?.corrigePublie ? `<button class="btn btn-p btn-s" data-act="quizCorr" data-id="${q.id}">${IC.ok} Publier corrigé & notes</button>` : ''}
        ${!reps.length ? `<button class="icon-btn" style="color:var(--rouge)" data-act="quizDel" data-id="${q.id}">${IC.trash}</button>` : ''}</div>` : `<div style="padding:12px 18px;border-top:1px solid var(--line)"><button class="btn btn-o btn-s" data-act="quizRes" data-id="${q.id}">${IC.chart} Résultats</button></div>`}
    </div>`;
  }).join('') || `<div class="card">${empty('Aucune évaluation en ligne pour le moment.', IC.check)}</div>`}</div>`;
};

// Éditeur de quiz (questions + bonnes réponses)
ACT.quizEdit = d => {
  const D = S.D, q = d.id ? D.quiz.find(x => x.id === d.id) : null, cle = q ? (D.cles || []).find(c => c.id === q.id) : null;
  S.quizCree = null;
  const forms = myFormations(D).filter(f => f.source !== 'mgr');
  // Brouillon de travail : questions avec leurs bonnes réponses
  const Q = q ? (q.questions || []).map((x, i) => {
    const k = cle?.cles?.[i];
    if (x.type === 'trou') { let n = 0; return { ...x, enonce: String(x.enonce).replace(/\[\[(\d+)\]\]/g, () => '{{' + ((k || [])[n++] || []).join('|') + '}}'), k: null }; }
    return { ...x, k };
  }) : [{ type: 'qcm', enonce: '', options: ['', '', '', ''], k: 0, points: 1 }];
  const meta = q ? { formationId: q.formationId, titre: q.titre, consignes: q.consignes || '', duree: q.duree || DUREE_DEF, sorties: q.sorties ?? SORTIES_DEF, limite: q.limite || '', coef: q.coef || 1, rubrique: q.rubrique || 'theorie' } : { formationId: S.fSel || forms[0]?.id || '', titre: '', consignes: '', duree: DUREE_DEF, sorties: SORTIES_DEF, limite: '', coef: 1 };
  const qHtml = (x, i) => {
    const opts = x.type === 'qcm' || x.type === 'multi' ? `<div style="margin-top:8px">${(x.options || []).map((o, j) => `<div style="display:flex;gap:8px;align-items:center;margin-bottom:6px"><input type="${x.type === 'qcm' ? 'radio' : 'checkbox'}" name="k${i}" data-k="${i}" value="${j}" ${x.type === 'qcm' ? (String(x.k) === String(j) ? 'checked' : '') : ((x.k || []).map(String).includes(String(j)) ? 'checked' : '')} title="Bonne réponse"><input class="inp" data-opt="${i}" data-j="${j}" value="${esc(o)}" placeholder="Réponse ${String.fromCharCode(65 + j)}"><button type="button" class="icon-btn" data-optdel="${i}" data-j="${j}">${IC.x}</button></div>`).join('')}<button type="button" class="btn btn-o btn-s" data-optadd="${i}">${IC.plus} Ajouter une réponse</button><div class="small muted" style="margin-top:4px">Cochez ${x.type === 'qcm' ? 'la bonne réponse' : 'toutes les bonnes réponses'}.</div></div>`
      : x.type === 'vf' ? `<div class="chk" style="margin-top:8px"><label><input type="radio" name="k${i}" data-k="${i}" value="0" ${String(x.k) === '0' ? 'checked' : ''}> Vrai est la bonne réponse</label><label><input type="radio" name="k${i}" data-k="${i}" value="1" ${String(x.k) === '1' ? 'checked' : ''}> Faux est la bonne réponse</label></div>`
      : x.type === 'trou' ? `<div class="small muted" style="margin-top:6px">Écrivez la phrase et mettez chaque réponse attendue entre doubles accolades. Variantes acceptées séparées par « | ».<br>Ex. : <code>La balise {{h1|&lt;h1&gt;}} crée un titre ; {{CSS}} gère la mise en forme.</code></div>`
      : x.type === 'courte' ? `<input class="inp" style="margin-top:8px" data-modele="${i}" value="${esc(x.k || '')}" placeholder="Éléments de réponse attendus (visible par vous seulement)">`
      : `<div class="small muted" style="margin-top:6px">L'apprenant dépose un lien (Google Drive, GitHub, Canva…) vers son travail ; vous notez ensuite.</div>`;
    return `<div class="card" style="margin-bottom:12px;border:1.5px solid var(--line)"><div class="card-b">
      <div style="display:flex;gap:8px;align-items:center;margin-bottom:8px"><b style="white-space:nowrap">Q${i + 1}</b><select class="inp" data-type="${i}">${Object.entries(Q_TYPES).map(([k, l]) => `<option value="${k}" ${x.type === k ? 'selected' : ''}>${l}</option>`).join('')}</select><input class="inp" style="width:80px" type="number" min="0.5" step="0.5" data-pts="${i}" value="${esc(x.points || 1)}" title="Points"><button type="button" class="icon-btn" style="color:var(--rouge)" data-qdel="${i}" title="Supprimer la question">${IC.trash}</button></div>
      <textarea class="inp" rows="2" data-enonce="${i}" placeholder="${x.type === 'trou' ? 'Phrase avec {{réponses}}' : 'Énoncé de la question'}">${esc(x.enonce || '')}</textarea>${opts}</div></div>`;
  };
  const body = () => `<div class="frow"><div class="fld"><label>Formation <span style="color:var(--rouge)">*</span></label><select class="inp" id="qz_f">${forms.map(f => `<option value="${f.id}" ${meta.formationId === f.id ? 'selected' : ''}>${esc(f.titre)}</option>`).join('')}</select></div><div class="fld"><label>Titre <span style="color:var(--rouge)">*</span></label><input class="inp" id="qz_t" value="${esc(meta.titre)}" placeholder="Ex. : Quiz n°1 — Bases d'Excel"></div></div>
    <div class="fld"><label>Consignes</label><textarea class="inp" id="qz_c" rows="2">${esc(meta.consignes)}</textarea></div>
    <div class="frow"><div class="fld"><label>Durée du chrono (minutes) <span style="color:var(--rouge)">*</span></label><input class="inp" type="number" min="1" max="240" id="qz_d" value="${esc(meta.duree)}"></div><div class="fld"><label>Sorties de page tolérées</label><select class="inp" id="qz_s">${[0, 1, 2, 3].map(n => `<option value="${n}" ${+meta.sorties === n ? 'selected' : ''}>${n === 0 ? 'Aucune : envoi dès la 1re sortie' : n + ' (envoi automatique à la ' + (n + 1) + 'e)'}</option>`).join('')}</select></div><div class="fld"><label>À rendre avant le</label><input class="inp" type="date" id="qz_l" value="${esc(meta.limite)}"></div></div>
    <div class="fld" style="max-width:200px"><label>Coefficient dans la moyenne</label><input class="inp" type="number" min="1" step="1" id="qz_k" value="${esc(meta.coef)}"></div>
    <div class="fld" style="max-width:320px"><label>Compte dans le bulletin en</label><select class="inp" id="qz_r">${RUB_OPTS.map(([k, l]) => `<option value="${k}" ${(meta.rubrique || 'theorie') === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
    <h4 style="margin:10px 0">Questions</h4><div id="qz_qs">${Q.map(qHtml).join('')}</div>
    <div style="display:flex;gap:6px;flex-wrap:wrap">${Object.entries(Q_TYPES).map(([k, l]) => `<button type="button" class="btn btn-o btn-s" data-qadd="${k}">${IC.plus} ${l.split(' (')[0]}</button>`).join('')}</div>`;
  const m = openModal({ title: q ? 'Modifier l\'évaluation' : 'Nouvelle évaluation en ligne', wide: true, ok: 'Enregistrer (brouillon)', body: body(), onOk: async () => { sync(); return save(); } });
  const sync = () => {
    meta.formationId = m.querySelector('#qz_f')?.value || ''; meta.titre = m.querySelector('#qz_t').value.trim(); meta.consignes = m.querySelector('#qz_c').value.trim();
    meta.duree = m.querySelector('#qz_d').value; meta.sorties = +m.querySelector('#qz_s').value; meta.limite = m.querySelector('#qz_l').value; meta.coef = m.querySelector('#qz_k').value || 1; meta.rubrique = m.querySelector('#qz_r')?.value || meta.rubrique || 'theorie';
    Q.forEach((x, i) => {
      x.enonce = m.querySelector(`[data-enonce="${i}"]`)?.value || ''; x.points = +(m.querySelector(`[data-pts="${i}"]`)?.value) || 1;
      if (x.type === 'qcm' || x.type === 'multi') { x.options = [...m.querySelectorAll(`[data-opt="${i}"]`)].map(e => e.value); const ch = [...m.querySelectorAll(`[data-k="${i}"]:checked`)].map(e => +e.value); x.k = x.type === 'qcm' ? (ch[0] ?? null) : ch; }
      else if (x.type === 'vf') { const ch = m.querySelector(`[data-k="${i}"]:checked`); x.k = ch ? +ch.value : null; }
      else if (x.type === 'courte') x.k = m.querySelector(`[data-modele="${i}"]`)?.value || '';
    });
  };
  const redraw = () => { m.querySelector('.modal-b').innerHTML = body(); wire(); };
  const wire = () => {
    const b = m.querySelector('.modal-b');
    b.querySelectorAll('[data-qadd]').forEach(e => e.onclick = () => { sync(); const t = e.dataset.qadd; Q.push({ type: t, enonce: '', options: t === 'qcm' || t === 'multi' ? ['', '', '', ''] : [], k: t === 'multi' ? [] : t === 'qcm' ? 0 : null, points: 1 }); redraw(); });
    b.querySelectorAll('[data-qdel]').forEach(e => e.onclick = () => { sync(); Q.splice(+e.dataset.qdel, 1); redraw(); });
    b.querySelectorAll('[data-type]').forEach(e => e.onchange = () => { sync(); const x = Q[+e.dataset.type]; x.type = e.value; x.options = x.type === 'qcm' || x.type === 'multi' ? (x.options?.length ? x.options : ['', '', '', '']) : []; x.k = x.type === 'multi' ? [] : x.type === 'qcm' ? 0 : null; redraw(); });
    b.querySelectorAll('[data-optadd]').forEach(e => e.onclick = () => { sync(); Q[+e.dataset.optadd].options.push(''); redraw(); });
    b.querySelectorAll('[data-optdel]').forEach(e => e.onclick = () => { sync(); const x = Q[+e.dataset.optdel], j = +e.dataset.j; x.options.splice(j, 1); if (x.type === 'qcm') x.k = x.k === j ? 0 : x.k > j ? x.k - 1 : x.k; else x.k = (x.k || []).filter(v => v !== j).map(v => v > j ? v - 1 : v); redraw(); });
  };
  wire();
  const save = async () => {
    if (!meta.formationId || !meta.titre) { toast('Choisissez la formation et donnez un titre.', 'bad'); return false; }
    if (!(+meta.duree >= 1 && +meta.duree <= 240)) { toast('Indiquez la durée du chrono (1 à 240 minutes) : toutes les évaluations sont chronométrées.', 'bad'); return false; }
    if (!Q.length) { toast('Ajoutez au moins une question.', 'bad'); return false; }
    const pub = [], cles = [];
    for (const [i, x] of Q.entries()) {
      if (!x.enonce.trim()) { toast(`Q${i + 1} : l'énoncé est vide.`, 'bad'); return false; }
      if (x.type === 'qcm' || x.type === 'multi') {
        const opts = x.options.map(o => o.trim()); if (opts.filter(Boolean).length < 2 || opts.some(o => !o)) { toast(`Q${i + 1} : remplissez au moins 2 réponses (et aucune vide).`, 'bad'); return false; }
        if (x.type === 'qcm' && (x.k == null || x.k >= opts.length)) { toast(`Q${i + 1} : cochez la bonne réponse.`, 'bad'); return false; }
        if (x.type === 'multi' && !(x.k || []).length) { toast(`Q${i + 1} : cochez au moins une bonne réponse.`, 'bad'); return false; }
        pub.push({ type: x.type, enonce: x.enonce.trim(), options: opts, points: x.points }); cles.push(x.k);
      } else if (x.type === 'vf') { if (x.k == null) { toast(`Q${i + 1} : indiquez si la bonne réponse est Vrai ou Faux.`, 'bad'); return false; } pub.push({ type: 'vf', enonce: x.enonce.trim(), options: ['Vrai', 'Faux'], points: x.points }); cles.push(x.k); }
      else if (x.type === 'trou') {
        const alts = []; let n = 0; const txt = x.enonce.replace(/\{\{([^}]*)\}\}/g, (_, a) => { alts.push(a.split('|').map(t => t.trim()).filter(Boolean)); return `[[${++n}]]`; });
        if (!alts.length || alts.some(a => !a.length)) { toast(`Q${i + 1} : mettez au moins une réponse entre {{ }}.`, 'bad'); return false; }
        pub.push({ type: 'trou', enonce: txt, nbTrous: alts.length, points: x.points }); cles.push(alts);
      } else { pub.push({ type: x.type, enonce: x.enonce.trim(), points: x.points }); cles.push(x.type === 'courte' ? (x.k || '') : ''); }
    }
    const data = { formationId: meta.formationId, titre: meta.titre, consignes: meta.consignes, duree: +meta.duree, sorties: +meta.sorties || 0, limite: meta.limite, coef: +meta.coef || 1, rubrique: meta.rubrique || 'theorie', questions: pub, majLe: new Date().toISOString() };
    let id = q?.id || S.quizCree;
    if (id) await DB.update('quiz', id, data); else id = S.quizCree = await DB.add('quiz', { ...data, publie: false, cloture: false, creeLe: new Date().toISOString(), creePar: S.user.email, creeParNom: S.user.nom });
    await DB.set('quiz_cles', id, { formationId: meta.formationId, cles, corrigePublie: cle?.corrigePublie || false });
    S.quizCree = null;
    toast('Évaluation enregistrée (brouillon). Publiez-la quand elle est prête.', 'ok'); rerender();
  };
};
ACT.quizPub = d => { const q = S.D.quiz.find(x => x.id === d.id); confirmBox(`Publier « ${esc(q.titre)} » ? Les apprenants de la formation seront notifiés et pourront répondre. Les questions ne pourront plus être modifiées après la première réponse.`, async () => { await DB.update('quiz', q.id, { publie: true, publieLe: new Date().toISOString() }); toast('Évaluation publiée', 'ok'); rerender(); }, 'Publier', 'btn-g'); };
ACT.quizClose = d => confirmBox('Clôturer cette évaluation ? Plus aucune réponse ne sera acceptée.', async () => { await DB.update('quiz', d.id, { cloture: true }); toast('Évaluation clôturée'); rerender(); }, 'Clôturer', 'btn-p');
ACT.quizCorr = d => {
  const D = S.D, q = D.quiz.find(x => x.id === d.id), cle = (D.cles || []).find(c => c.id === q.id), reps = (D.reponses || []).filter(r => r.quizId === q.id);
  const aCorr = reps.filter(r => corrigerQuiz(q, cle, r).manuel).length;
  confirmBox(`${aCorr ? `<b>${aCorr} copie(s) contiennent encore des réponses à corriger</b> : elles n'auront pas de note tant que vous ne les aurez pas corrigées.<br><br>` : ''}Publier le corrigé et les notes de « ${esc(q.titre)} » ? Les apprenants verront leurs réponses, la correction et leur note, qui comptera dans leur moyenne.`, async () => { await DB.update('quiz_cles', q.id, { corrigePublie: true, publieLe: new Date().toISOString() }); await DB.update('quiz', q.id, { cloture: true }); toast('Corrigé et notes publiés', 'ok'); rerender(); }, 'Publier', 'btn-p');
};
ACT.quizDel = d => confirmBox('Supprimer cette évaluation (aucune réponse reçue) ?', async () => { await DB.remove('quiz', d.id); await DB.remove('quiz_cles', d.id).catch(() => { }); toast('Évaluation supprimée'); rerender(); }, 'Supprimer');
ACT.quizRes = d => {
  const D = S.D, q = D.quiz.find(x => x.id === d.id), cle = (D.cles || []).find(c => c.id === q.id), ins = enrolled(D, q.formationId);
  openModal({ title: `Résultats — ${esc(q.titre)}`, wide: true, noFooter: true, body: `<div class="tbl-wrap"><table><thead><tr><th>Apprenant</th><th>Envoyé le</th><th>Sorties</th><th>Points</th><th>Note /20</th><th></th></tr></thead><tbody>${ins.map(a => {
    const r = (D.reponses || []).find(x => x.quizId === q.id && x.email === a.id); if (!r) return `<tr><td class="strong">${esc(a.nom)} ${esc(a.prenoms)}</td><td colspan="4"><span class="b b-g">Pas encore commencé</span></td><td></td></tr>`;
    if (repEnCours(q, r)) return `<tr><td class="strong">${esc(a.nom)} ${esc(a.prenoms)}</td><td colspan="4"><span class="b b-b">En cours — fin du chrono à ${new Date(finTentative(q, r)).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span> ${sortiesBadge(r)}</td><td></td></tr>`;
    const c = corrigerQuiz(q, cle, r);
    return `<tr><td class="strong">${esc(a.nom)} ${esc(a.prenoms)}</td><td class="small">${fDT(r.soumisLe || new Date(finTentative(q, r)).toISOString())}${r.motifEnvoi === 'temps' || (!r.soumisLe && r.statut === 'En cours') ? '<br><span class="muted">temps écoulé</span>' : r.motifEnvoi === 'sorties' ? '<br><span style="color:var(--rouge)">envoi forcé (sorties)</span>' : ''}</td><td>${sortiesBadge(r)}</td><td>${c.pts}/${c.max}</td><td>${c.manuel ? '<span class="b b-r">À corriger</span>' : moyBadge(c.note20)}</td><td class="right">${can('quiz') ? `<button class="btn btn-o btn-s" data-act="quizCopie" data-id="${esc(r.id)}">${c.manuel ? 'Corriger' : 'Voir la copie'}</button>` : ''}</td></tr>`;
  }).join('') || '<tr><td colspan="6" class="center muted">Aucun apprenant inscrit</td></tr>'}</tbody></table></div>` });
};
// Copie d'un apprenant : affichage + notation manuelle des questions rédigées / devoirs
function copieHTML(q, cle, r, opts = {}) {
  const c = corrigerQuiz(q, cle, r), showKey = !!cle;
  return (q.questions || []).map((x, i) => {
    const rep = r?.reponses?.[i], k = cle?.cles?.[i], g = c.det[i];
    let rendu = '';
    if (x.type === 'qcm' || x.type === 'vf') rendu = (x.options || []).map((o, j) => `<div class="small" style="padding:2px 0">${String(rep) === String(j) ? '◉' : '○'} ${esc(o)}${showKey && String(k) === String(j) ? ' <span class="b b-v">bonne réponse</span>' : ''}</div>`).join('');
    else if (x.type === 'multi') rendu = (x.options || []).map((o, j) => `<div class="small" style="padding:2px 0">${(rep || []).map(String).includes(String(j)) ? '☑' : '☐'} ${esc(o)}${showKey && (k || []).map(String).includes(String(j)) ? ' <span class="b b-v">bonne réponse</span>' : ''}</div>`).join('');
    else if (x.type === 'trou') { let n = 0; rendu = `<div class="small">${esc(x.enonce).replace(/\[\[(\d+)\]\]/g, () => { const j = n++; const ok = showKey && (k?.[j] || []).map(normRep).includes(normRep(rep?.[j])); return `<b style="color:var(--${showKey ? (ok ? 'vert' : 'rouge') : 'ink'})">${esc(rep?.[j] || '…')}</b>${showKey && !ok ? ` <span class="muted">(${esc((k?.[j] || []).join(' / '))})</span>` : ''}`; })}</div>`; }
    else if (x.type === 'lien') rendu = rep ? `<a href="${esc(rep)}" target="_blank" rel="noopener">${esc(rep)}</a>` : '<span class="muted">Aucun lien déposé</span>';
    else rendu = `<div class="small" style="white-space:pre-line;background:var(--bg);padding:8px;border-radius:8px">${esc(rep || '—')}</div>${showKey && k && !isStudent() ? `<div class="small muted">Attendu : ${esc(k)}</div>` : ''}`;
    const manuelle = x.type === 'courte' || x.type === 'lien';
    return `<div style="padding:10px 0;border-bottom:1px solid var(--line)"><div style="display:flex;gap:8px"><b>Q${i + 1}.</b><div style="flex:1">${x.type === 'trou' ? '' : esc(x.enonce)}</div>${opts.noter && manuelle ? `<input class="inp" style="width:90px" type="number" min="0" max="${x.points || 1}" step="0.25" data-man="${i}" value="${esc(r?.manuel?.[i] ?? '')}" placeholder="/${x.points || 1}">` : `<span class="b ${g == null ? 'b-o' : g >= (x.points || 1) ? 'b-v' : g > 0 ? 'b-o' : 'b-r'}">${g == null ? 'à corriger' : Math.round(g * 100) / 100 + '/' + (x.points || 1)}</span>`}</div><div style="margin:6px 0 0 28px">${rendu}</div></div>`;
  }).join('');
}
ACT.quizCopie = d => {
  const D = S.D, r = D.reponses.find(x => x.id === d.id), q = D.quiz.find(x => x.id === r.quizId), cle = (D.cles || []).find(c => c.id === q.id);
  const aNoter = (q.questions || []).some(x => x.type === 'courte' || x.type === 'lien');
  openModal({ title: `Copie de ${esc(aName(D, r.email))}`, wide: true, ok: 'Enregistrer la correction', okClass: 'btn-g', body: copieHTML(q, cle, r, { noter: true }),
    onOk: aNoter ? async (m) => { const man = { ...(r.manuel || {}) }; m.querySelectorAll('[data-man]').forEach(i => { if (i.value !== '') man[i.dataset.man] = Math.min(+i.max, Math.max(0, +i.value)); }); await DB.update('reponses', r.id, { manuel: man, corrigePar: S.user.email, corrigeLe: new Date().toISOString() }); toast('Correction enregistrée', 'ok'); rerender(); } : null });
};

// --- Espace apprenant
PAGES.mesquiz = D => {
  const a = D.apprenants[0] || {}, me = S.user.email;
  const L = (D.quiz || []).filter(q => q.publie && (a.formations || []).includes(q.formationId)).sort((x, y) => (y.publieLe || '').localeCompare(x.publieLe || ''));
  return `<div class="alert info">${IC.info}<div><b>Évaluations chronométrées, une seule tentative.</b> Le chrono démarre quand vous cliquez sur « Commencer » et ne s'arrête plus, même si vous fermez la page. Pendant l'épreuve, ne quittez pas la page : chaque sortie (autre onglet, autre application, fermeture) est enregistrée et vue par le formateur ; au-delà du nombre toléré, vos réponses sont envoyées automatiquement. Votre note apparaît quand le formateur publie le corrigé.</div></div>
  <div class="grid g2">${L.map(q => {
    const r = (D.reponses || []).find(x => x.quizId === q.id), cle = (D.cles || []).find(c => c.id === q.id), enc = repEnCours(q, r), c = r && !enc && cle ? corrigerQuiz(q, cle, r) : null;
    const expire = q.limite && q.limite < TODAY();
    const etat = enc ? '<span class="b b-b">En cours — chrono actif</span>' : r ? (c ? (c.manuel ? '<span class="b b-o">Correction en cours</span>' : `<span class="b b-v">Note : ${c.note20.toFixed(2)}/20</span>`) : '<span class="b b-b">Envoyé — en attente du corrigé</span>') : q.cloture || expire ? '<span class="b b-r">Fermé — non rendu</span>' : '<span class="b b-o">À faire</span>';
    return `<div class="card"><div class="card-b"><div style="margin-bottom:8px">${etat}</div><h3 style="font-size:15px">${esc(q.titre)}</h3><div class="small muted">${esc(fName(D, q.formationId))} · ${(q.questions || []).length} question(s) · ⏱ ${dureeQ(q)} min${q.limite ? ' · avant le ' + fDate(q.limite) : ''}</div>${q.consignes ? `<p class="small" style="margin-top:8px">${esc(q.consignes)}</p>` : ''}</div>
      <div style="padding:12px 18px;border-top:1px solid var(--line)">${enc ? `<button class="btn btn-p" data-act="quizPasser" data-id="${q.id}">${IC.clock} Reprendre (chrono en cours)</button>` : !r && !q.cloture && !expire ? `<button class="btn btn-p" data-act="quizPasser" data-id="${q.id}">${IC.check} Commencer</button>` : r && c && cle ? `<button class="btn btn-o" data-act="quizMaCopie" data-id="${q.id}">${IC.eye} Voir ma correction</button>` : ''}</div></div>`;
  }).join('') || `<div class="card">${empty('Aucune évaluation en ligne pour vos formations.', IC.check)}</div>`}</div>`;
};
ACT.quizMaCopie = d => { const D = S.D, q = D.quiz.find(x => x.id === d.id), cle = D.cles.find(c => c.id === q.id), r = D.reponses.find(x => x.quizId === q.id), c = corrigerQuiz(q, cle, r); openModal({ title: `${esc(q.titre)} — ${c.manuel ? 'correction en cours' : c.note20.toFixed(2) + '/20'}`, wide: true, noFooter: true, body: copieHTML(q, cle, r) }); };
// ============================================================
// COMPRÉHENSION DES SÉANCES (0 à 10) ET DEMANDES D'AIDE
// - Après chaque séance où il était présent (Académie, tutorat, activité), l'apprenant note sa compréhension de 0 à 10.
// - Il peut demander de l'aide à son formateur (formation) ou aux tuteurs de sa spécialité (tutorat) :
//   la demande est enregistrée dans demandes_aide (lue par CVPB Académie ET CVPB Manager) et les destinataires sont notifiés.
// ============================================================
const AIDE_STAFF = ['president', 'vp', 'sg', 'resp_formation', 'resp_suivi', 'formateur'];
const compId = (sid, email) => sid + '_' + lower(email).replace(/[^a-z0-9]/g, '_');
const NIV_COMP = n => n == null ? ['—', 'b-g'] : n >= 8 ? ['Bien compris', 'b-v'] : n >= 5 ? ['Moyennement', 'b-o'] : ['Difficile', 'b-r'];
const codeSpecEtu = a => codeSpec(a?.specialite || '') || (String(a?.specialite || '').match(/[A-Z]{2,5}-[A-Z]{2,5}/) || [])[0] || String(a?.specialite || '');
// Séances suivies (présent ou en retard) par l'apprenant, les plus récentes d'abord
function seancesSuivies(D, me, jours = 60) {
  const lim = ymd(new Date(Date.now() - jours * 864e5)), t = TODAY();
  const ids = new Set(D.presences.filter(p => p.email === me && (p.statut === 'P' || p.statut === 'R')).map(p => p.seanceId));
  return D.seances.filter(s => ids.has(s.id) && s.date && s.date <= t && s.date >= lim).sort((a, b) => b.date.localeCompare(a.date));
}
const maComp = (D, sid) => (D.comprehension || []).find(c => c.seanceId === sid && c.email === S.user.email);
// Destinataires d'une demande « formation » : formateur(s) de la formation (Académie et/ou CVPB Manager)
function destFormation(D, fid) {
  const f = D.formations.find(x => x.id === fid) || {}, L = new Set();
  if (f.formateurEmail) L.add(lower(f.formateurEmail));
  (f.formateurs || []).forEach(e => L.add(lower(e)));
  const code = f.codeCVPB; if (code) ((D.mgrFormations || []).find(m => (m.code || m.id) === code)?.formateurs || []).forEach(e => L.add(lower(e)));
  return [...L].filter(Boolean);
}
// Notification côté CVPB Manager (canaux : e_<email> pour une personne, rôle « tuteur » / « tuteurs » / « formation »)
async function notifierManager(canaux, texte) {
  if (S.apercu) return;
  if (DEMO || !S.fb?.auth?.currentUser) return;
  const { doc, setDoc } = S.fb.fs, id = 'A' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const data = { le: new Date().toISOString(), par: S.fb.auth.currentUser.uid, parNom: S.user.nom || S.user.email, role: 'etudiant', action: 'aide', texte, pour: canaux };
  await Promise.all(canaux.map(c => setDoc(doc(S.fb.db, 'notifs', c, 'items', id), data).catch(e => console.warn('notif', c, e))));
}

// ---------- Page apprenant ----------
PAGES.aide = D => {
  if (!isStudent()) return PAGES.aides(D);
  const me = S.user.email, L = seancesSuivies(D, me), mes = (D.aides || []).filter(x => x.email === me).sort((a, b) => (b.creeLe || '').localeCompare(a.creeLe || ''));
  const aNoter = L.filter(s => !maComp(D, s.id)).length;
  const ligne = s => { const c = maComp(D, s.id), [lib, cl] = NIV_COMP(c?.note);
    return `<div class="list-i" style="flex-wrap:wrap;gap:8px"><div style="flex:1;min-width:200px"><div class="t">${esc(s.theme || 'Séance')}</div><div class="s">${esc(fName(D, s.formationId))} · ${fDate(s.date)}</div></div>
      <div style="display:flex;gap:3px;flex-wrap:wrap;align-items:center">${Array.from({ length: 11 }, (_, n) => `<button class="btn btn-s ${c?.note === n ? (n >= 8 ? 'btn-g' : n >= 5 ? 'btn-p' : 'btn-d') : 'btn-o'}" style="min-width:44px;padding:6px 0" data-act="compNoter" data-sid="${esc(s.id)}" data-n="${n}" title="${n}/10">${n}</button>`).join('')}
      ${c ? `<span class="b ${cl}" style="margin-left:6px">${c.note}/10 · ${lib}</span>` : ''}</div>
      ${c && c.note < 5 ? `<div class="small" style="width:100%">Vous avez eu du mal ? <a href="#" data-act="aideForm" data-fid="${esc(s.formationId)}" data-sid="${esc(s.id)}">Demander de l'aide sur cette séance</a></div>` : ''}</div>`; };
  return `<div class="alert info">${IC.info}<div>Après chaque séance, indiquez <b>votre niveau de compréhension de 0 (rien compris) à 10 (tout compris)</b>. Votre formateur ou tuteur voit la moyenne de la séance pour adapter la suite. Besoin d'explications ? <b>Demandez de l'aide</b> : votre formateur ou les tuteurs de votre spécialité sont notifiés.</div></div>
  <div class="grid g2"><div class="card"><div class="card-h"><h3>Ma compréhension des séances</h3>${aNoter ? `<span class="b b-o">${aNoter} à noter</span>` : ''}</div>${L.map(ligne).join('') || empty('Aucune séance suivie ces 60 derniers jours.', IC.check)}</div>
  <div class="card"><div class="card-h"><h3>Mes demandes d'aide</h3><button class="btn btn-p btn-s" data-act="aideForm">${IC.plus} Demander de l'aide</button></div>
    ${mes.map(x => `<div class="list-i" style="display:block"><div style="display:flex;gap:8px;align-items:center"><div class="t" style="flex:1">${esc(x.sujet)}</div>${aideStatut(x)}</div>
      <div class="s">${x.type === 'tutorat' ? `Tutorat · ${esc(x.specCode || '')} ${esc(x.niveau || '')}` : esc(x.formationTitre || '')} · ${fDT(x.creeLe)}</div>
      <div class="small" style="margin-top:6px;white-space:pre-line">${esc(x.message)}</div>
      ${(x.reponses || []).map(r => `<div class="small" style="margin-top:8px;padding:8px 10px;border-radius:10px;background:var(--vert-l)"><b>${esc(r.parNom)}</b> · ${fDT(r.le)}<div style="white-space:pre-line;margin-top:4px">${esc(r.texte)}</div></div>`).join('')}
      ${x.statut !== 'Résolue' ? `<div style="margin-top:8px"><button class="btn btn-o btn-s" data-act="aideResolue" data-id="${esc(x.id)}">${IC.ok} Mon problème est réglé</button></div>` : ''}</div>`).join('') || empty('Aucune demande. Vous bloquez sur un cours ? Cliquez sur « Demander de l\'aide ».', IC.info)}</div></div>`;
};
const aideStatut = x => `<span class="b ${x.statut === 'Résolue' ? 'b-v' : x.statut === 'Prise en charge' ? 'b-b' : 'b-o'}">${esc(x.statut || 'Nouvelle')}</span>`;
ACT.compNoter = async d => {
  const D = S.D, s = D.seances.find(x => x.id === d.sid); if (!s) return;
  const a = D.apprenants[0] || {}, id = compId(s.id, S.user.email), n = +d.n;
  const data = { seanceId: s.id, formationId: s.formationId, formationTitre: fName(D, s.formationId), source: s.source || 'aca', date: s.date, email: S.user.email, matricule: a.matricule || '', note: n, le: new Date().toISOString() };
  try { await DB.set('comprehension', id, data); D.comprehension = [...(D.comprehension || []).filter(c => c.id !== id), { ...data, id }]; toast(`Compréhension ${n}/10 enregistrée`, 'ok'); render(); }
  catch (e) { toast('Enregistrement impossible : ' + e.message, 'bad'); }
};
ACT.aideForm = d => {
  const D = S.D, a = D.apprenants[0] || {};
  const forms = D.formations.filter(f => (a.formations || []).includes(f.id) && !f.horsAcademie);
  const sp = codeSpecEtu(a);
  openModal({ title: 'Demander de l\'aide', ok: 'Envoyer la demande', okClass: 'btn-g', body: `
    <div class="fld"><label>À qui ?</label><select class="inp" id="ai_t"><option value="formation">Au formateur d'une formation</option><option value="tutorat">Aux tuteurs de ma spécialité (${esc(sp || '—')} · ${esc(a.niveau || '')})</option></select></div>
    <div class="fld" id="ai_fw"><label>Formation</label><select class="inp" id="ai_f">${forms.map(f => `<option value="${f.id}" ${f.id === d.fid ? 'selected' : ''}>${esc(f.titre)}</option>`).join('') || '<option value="">Aucune formation</option>'}</select></div>
    <div class="fld"><label>Sujet <span style="color:var(--rouge)">*</span></label><input class="inp" id="ai_s" maxlength="100" placeholder="Ex. : Je ne comprends pas les formules RECHERCHEV" value="${d.sid ? esc('Séance du ' + fShort((D.seances.find(x => x.id === d.sid) || {}).date)) + ' : ' : ''}"></div>
    <div class="fld"><label>Expliquez votre difficulté <span style="color:var(--rouge)">*</span></label><textarea class="inp" id="ai_m" rows="5" maxlength="1500" placeholder="Ce que vous avez compris, ce qui bloque, ce que vous avez déjà essayé…"></textarea></div>
    <p class="small muted">Votre demande est visible par le(s) destinataire(s) et les responsables pédagogiques. Ne partagez pas d'informations personnelles inutiles.</p>`,
    onOk: async m => {
      const type = m.querySelector('#ai_t').value, fid = m.querySelector('#ai_f').value, sujet = m.querySelector('#ai_s').value.trim(), message = m.querySelector('#ai_m').value.trim();
      if (sujet.length < 5 || message.length < 15) { toast('Précisez le sujet et expliquez votre difficulté (quelques phrases).', 'bad'); return false; }
      if (type === 'formation' && !fid) { toast('Choisissez la formation.', 'bad'); return false; }
      const f = D.formations.find(x => x.id === fid) || {}, dest = type === 'formation' ? destFormation(D, fid) : [];
      const data = { email: S.user.email, matricule: a.matricule || '', nom: `${a.nom || ''} ${a.prenoms || ''}`.trim(), niveau: a.niveau || '', specialite: a.specialite || '', specCode: sp, type,
        formationId: type === 'formation' ? fid : '', formationCode: type === 'formation' ? (f.codeCVPB || '') : '', formationTitre: type === 'formation' ? (f.titre || '') : 'Tutorat',
        seanceId: d.sid || '', destinataires: dest, sujet, message, statut: 'Nouvelle', reponses: [], creeLe: new Date().toISOString() };
      try {
        const id = await DB.add('aides', data); D.aides = [...(D.aides || []), { ...data, id }];
        const txt = `Demande d'aide de ${data.nom} (${type === 'tutorat' ? `tutorat ${sp} ${data.niveau}` : data.formationTitre}) : ${sujet}`;
        notifierManager(type === 'tutorat' ? ['tuteur', 'tuteurs'] : [...dest.map(e => 'e_' + e), 'formation'], txt);
        toast(type === 'formation' && !dest.length ? 'Demande envoyée aux responsables pédagogiques (aucun formateur n\'est encore affecté à cette formation).' : 'Demande envoyée ✅ Vous serez notifié(e) de la réponse.', 'ok'); render();
      } catch (e) { toast('Envoi impossible : ' + e.message, 'bad'); return false; }
    } });
  const sync = () => { m2.querySelector('#ai_fw').style.display = m2.querySelector('#ai_t').value === 'formation' ? '' : 'none'; };
  const m2 = $('#modal'); m2.querySelector('#ai_t').onchange = sync; if (!forms.length) { m2.querySelector('#ai_t').value = 'tutorat'; } sync();
};
ACT.aideResolue = async d => { try { await DB.update('aides', d.id, { statut: 'Résolue', majLe: new Date().toISOString() }); const x = (S.D.aides || []).find(y => y.id === d.id); if (x) x.statut = 'Résolue'; toast('Merci, demande clôturée', 'ok'); render(); } catch (e) { toast(e.message, 'bad'); } };

// ---------- Page personnel : demandes reçues et compréhension par séance ----------
const aidesPourMoi = D => (D.aides || []).filter(x => S.role !== 'formateur' || (x.destinataires || []).includes(lower(S.user.email)) || myFormations(D).some(f => f.id === x.formationId));
PAGES.aides = D => {
  const tab = S.aTab || 'demandes';
  const tabs = `<div class="tabs" style="margin-bottom:12px">${[['demandes', 'Demandes d\'aide'], ['comp', 'Compréhension des séances']].map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" data-act="aTab" data-t="${k}">${l}</button>`).join('')}</div>`;
  if (tab === 'comp') {
    const fids = new Set(myFormations(D).map(f => f.id)), par = {};
    (D.comprehension || []).forEach(c => (par[c.seanceId] ||= []).push(c));
    const L = D.seances.filter(s => par[s.id] && (S.role !== 'formateur' || fids.has(s.formationId))).sort((a, b) => b.date.localeCompare(a.date));
    return tabs + `<div class="alert info">${IC.info}<div>Moyenne des réponses des apprenants présents (0 = rien compris, 10 = tout compris). Une séance sous 5/10 mérite une reprise ou une séance d'explication.</div></div>
    <div class="card tbl-wrap"><table><thead><tr><th>Séance</th><th>Formation</th><th>Réponses</th><th>Moyenne</th><th>Sous 5/10</th></tr></thead><tbody>${L.map(s => { const r = par[s.id], m = sum(r, x => x.note) / r.length, bas = r.filter(x => x.note < 5).length, [lib, cl] = NIV_COMP(Math.round(m));
      return `<tr><td><div class="strong">${esc(s.theme || 'Séance')}</div><div class="small muted">${fDate(s.date)}</div></td><td class="small">${esc(fName(D, s.formationId))}</td><td>${r.length}/${D.presences.filter(p => p.seanceId === s.id && (p.statut === 'P' || p.statut === 'R')).length || '—'}</td><td><span class="b ${cl}">${(Math.round(m * 10) / 10).toString().replace('.', ',')}/10</span></td><td>${bas ? `<span class="b b-r" title="${esc(r.filter(x => x.note < 5).map(x => aName(D, x.email) + ' : ' + x.note).join('\n'))}">${bas}</span>` : '0'}</td></tr>`; }).join('') || `<tr><td colspan="5">${empty('Aucune réponse pour le moment.', IC.chart)}</td></tr>`}</tbody></table></div>`;
  }
  const L = aidesPourMoi(D).sort((a, b) => (a.statut === 'Résolue') - (b.statut === 'Résolue') || (b.creeLe || '').localeCompare(a.creeLe || ''));
  return tabs + `<div class="alert info">${IC.info}<div>Les demandes « tutorat » sont aussi visibles par les tuteurs dans CVPB Manager. Répondez par écrit ou proposez une séance d'explication.</div></div>
  <div class="card">${L.map(x => `<div class="list-i" style="display:block"><div style="display:flex;gap:8px;align-items:center"><div class="t" style="flex:1">${esc(x.sujet)}</div>${aideStatut(x)}</div>
    <div class="s">${esc(x.nom)} · ${esc(x.matricule)} · ${x.type === 'tutorat' ? `Tutorat ${esc(x.specCode || '')} ${esc(x.niveau || '')}` : esc(x.formationTitre)} · ${fDT(x.creeLe)}</div>
    <div class="small" style="margin-top:6px;white-space:pre-line">${esc(x.message)}</div>
    ${(x.reponses || []).map(r => `<div class="small" style="margin-top:8px;padding:8px 10px;border-radius:10px;background:var(--vert-l)"><b>${esc(r.parNom)}</b> · ${fDT(r.le)}<div style="white-space:pre-line;margin-top:4px">${esc(r.texte)}</div></div>`).join('')}
    ${x.statut !== 'Résolue' && ['president', 'resp_formation', 'resp_suivi', 'formateur'].includes(S.role) ? `<div style="margin-top:8px"><button class="btn btn-p btn-s" data-act="aideRepondre" data-id="${esc(x.id)}">${IC.send} Répondre</button></div>` : ''}</div>`).join('') || empty('Aucune demande d\'aide.', IC.info)}</div>`;
};
ACT.aTab = d => { S.aTab = d.t; render(); };
ACT.aideRepondre = d => {
  const x = (S.D.aides || []).find(y => y.id === d.id); if (!x) return;
  openModal({ title: `Répondre à ${esc(x.nom)}`, ok: 'Envoyer la réponse', okClass: 'btn-g', body: `<p class="small muted">${esc(x.sujet)}</p><div class="fld"><label>Votre réponse</label><textarea class="inp" id="ar_t" rows="5" maxlength="2000" placeholder="Explication, ressource, ou proposition de séance (date, heure, lieu/lien)…"></textarea></div><div class="fld"><label>Statut</label><select class="inp" id="ar_s"><option>Prise en charge</option><option>Résolue</option></select></div>`,
    onOk: async m => { const t = m.querySelector('#ar_t').value.trim(); if (t.length < 3) { toast('Écrivez votre réponse.', 'bad'); return false; }
      const reps = [...(x.reponses || []), { par: S.user.email, parNom: S.user.nom || S.user.email, le: new Date().toISOString(), texte: t }];
      try { await DB.update('aides', x.id, { reponses: reps, statut: m.querySelector('#ar_s').value, majLe: new Date().toISOString() }); x.reponses = reps; x.statut = m.querySelector('#ar_s').value; toast('Réponse envoyée : l\'apprenant est notifié.', 'ok'); render(); }
      catch (e) { toast(e.message, 'bad'); return false; } } });
};
function notifsAide(D, me, r) {
  if (r === 'etudiant') {
    const n1 = (D.aides || []).filter(x => x.email === me).flatMap(x => (x.reponses || []).map((rp, i) => ({ id: `air_${x.id}_${i}`, local: true, dest: me, cat: 'aide', titre: 'Réponse à votre demande d\'aide', message: `${rp.parNom} : ${String(rp.texte).slice(0, 140)}`, date: rp.le })));
    const t7 = ymd(new Date(Date.now() - 7 * 864e5));
    const n2 = seancesSuivies(D, me, 7).filter(s => s.date >= t7 && !maComp(D, s.id)).map(s => ({ id: 'cmp_' + s.id, local: true, dest: me, cat: 'aide', titre: 'Votre compréhension de la séance ?', message: `${fName(D, s.formationId)} — ${fDate(s.date)} : notez-la de 0 à 10.`, date: s.date + 'T20:00:00' }));
    return [...n1, ...n2];
  }
  if (!AIDE_STAFF.includes(r)) return [];
  return aidesPourMoi(D).filter(x => x.statut === 'Nouvelle').map(x => ({ id: 'ain_' + x.id, local: true, dest: me, cat: 'aide', titre: 'Nouvelle demande d\'aide', message: `${x.nom} — ${x.sujet}`, date: x.creeLe }));
}

// ============================================================
// ÉDITEUR DE DONNÉES — Présidence uniquement (comptes listés dans config.js › superAdmins)
// Modifie, crée ou supprime n'importe quel document des deux applications (même base Firebase).
// Le serveur (règles Firestore) n'autorise ces écritures qu'au compte de la Présidence.
// ============================================================
const estSuperAca = () => S.role === 'president' && (DEMO || (CONFIG.superAdmins || []).map(lower).includes(lower(S.user.email)));
const ED_COLS = [
  ['CVPB Académie', ['aca_apprenants', 'aca_formations', 'aca_seances', 'aca_presences', 'aca_exercices', 'aca_notes', 'aca_quiz', 'aca_quiz_cles', 'aca_rangs', 'aca_reponses', 'aca_comprehension', 'aca_sanctions', 'aca_activites', 'aca_annonces', 'aca_infos', 'aca_validations', 'aca_seances_liens', 'aca_lecons', 'aca_avancement', 'aca_certificats', 'aca_notifications', 'aca_profils', 'aca_settings', 'demandes_aide']],
  ['CVPB Manager', ['etudiants', 'prive', 'encaissements', 'depots', 'operations', 'tshirts', 'formations', 'seances', 'notes', 'notes_eleves', 'programme', 'pointages_tutorat', 'pointages_communaute', 'affectations', 'rapports_tuteurs', 'rapports_delegues', 'demandes_cours', 'notes_tuteurs', 'consignes', 'decisions', 'taches', 'reunions', 'evaluations', 'users', 'parametres', 'audit']]
];
const edLogique = col => { if (col.startsWith('aca_')) return col.slice(4); const r = Object.entries(PHYS_MAP).find(([, v]) => v === col); return r ? r[0] : col; };
const ED = {
  async list(col) { if (DEMO) return (DemoDB.data[edLogique(col)] || []).map(x => ({ ...x })); const { collection, getDocs } = S.fb.fs; const sn = await getDocs(collection(S.fb.db, col)); return sn.docs.map(d => ({ ...d.data(), id: d.id })); },
  async set(col, id, o) { garde(); if (DEMO) { const k = edLogique(col), arr = DemoDB.data[k] = DemoDB.data[k] || [], i = arr.findIndex(x => x.id === id), v = { ...o, id }; if (i >= 0) arr[i] = v; else arr.push(v); DemoDB.save(); return; } const { doc, setDoc } = S.fb.fs; await setDoc(doc(S.fb.db, col, id), o); },
  async del(col, id) { garde(); if (DEMO) { const k = edLogique(col); DemoDB.data[k] = (DemoDB.data[k] || []).filter(x => x.id !== id); DemoDB.save(); return; } const { doc, deleteDoc } = S.fb.fs; await deleteDoc(doc(S.fb.db, col, id)); }
};
const edTypeA = v => v === null ? 'null' : typeof v === 'object' ? 'json' : typeof v === 'number' ? 'nombre' : typeof v === 'boolean' ? 'booleen' : 'texte';
PAGES.donnees = D => {
  if (!estSuperAca()) return `<div class="alert bad">${IC.lock}<div>Réservé au compte de la Présidence.</div></div>`;
  const E = (S.ed ||= { col: 'aca_apprenants', q: '', docs: null, err: '' });
  let L = E.docs || []; const q = lower(E.q); if (q) L = L.filter(d => lower(d.id + ' ' + JSON.stringify(d)).includes(q));
  const resume = d => Object.entries(d).filter(([k]) => k !== 'id').slice(0, 4).map(([k, v]) => `${k} : ${typeof v === 'object' && v ? (Array.isArray(v) ? `[${v.length}]` : '{…}') : String(v).slice(0, 40)}`).join(' · ');
  return `<div class="alert warn">${IC.shield}<div><b>Éditeur de données — Présidence uniquement.</b> Modifiez, créez ou supprimez n'importe quelle donnée de CVPB Académie et de CVPB Manager. Les liens entre documents (matricules, numéros, identifiants) ne sont pas recalculés : modifiez avec prudence.</div></div>
  <div class="toolbar"><select class="inp" id="edCol" style="max-width:260px">${ED_COLS.map(([g, l]) => `<optgroup label="${g}">${l.map(c => `<option ${c === E.col ? 'selected' : ''}>${c}</option>`).join('')}</optgroup>`).join('')}</select>
    <button class="btn btn-o" data-act="edLoad">${E.docs ? 'Recharger' : 'Afficher'}</button><input class="inp" id="edQ" placeholder="Rechercher" value="${esc(E.q)}" style="max-width:220px"><span class="sp"></span><button class="btn btn-p" data-act="edOpen">${IC.plus} Nouveau</button></div>
  ${E.err ? `<div class="alert bad">${IC.alert}<div>${esc(E.err)}</div></div>` : ''}
  ${E.docs ? `<div class="card tbl-wrap"><table><thead><tr><th>Identifiant</th><th>Contenu</th><th></th></tr></thead><tbody>${L.slice(0, 300).map(d => `<tr><td class="small strong">${esc(d.id)}</td><td class="small">${esc(resume(d))}</td><td class="right"><button class="btn btn-o btn-s" data-act="edOpen" data-id="${esc(d.id)}">${IC.edit} Modifier</button></td></tr>`).join('') || `<tr><td colspan="3">${empty('Aucun document.')}</td></tr>`}</tbody></table></div><p class="small muted">${E.docs.length} document(s)${L.length > 300 ? ' · 300 premiers affichés' : ''}</p>` : '<p class="small muted">Choisissez une collection puis « Afficher ».</p>'}`;
};
ACT.edLoad = async () => { const E = S.ed; E.col = $('#edCol').value; E.q = $('#edQ').value; E.err = ''; try { E.docs = (await ED.list(E.col)).sort((a, b) => String(a.id).localeCompare(String(b.id))); } catch (e) { E.docs = []; E.err = 'Lecture impossible : publiez les règles Firebase v23 (accès total de la Présidence). ' + e.message; } render(); };
ACT.edOpen = d => {
  const E = S.ed; E.col = $('#edCol')?.value || E.col; const isNew = !d.id, d0 = isNew ? {} : { ...((E.docs || []).find(x => x.id === d.id) || {}) }; delete d0.id;
  const champ = (k, v) => { const t = edTypeA(v); return `<div class="edrow" style="display:grid;grid-template-columns:minmax(100px,170px) 120px 1fr 34px;gap:6px;margin-bottom:6px;align-items:start"><input class="inp edk" value="${esc(k)}" placeholder="champ"><select class="inp edt">${[['texte', 'Texte'], ['nombre', 'Nombre'], ['booleen', 'Vrai/Faux'], ['json', 'Liste / objet'], ['null', 'Vide']].map(([a, b]) => `<option value="${a}" ${a === t ? 'selected' : ''}>${b}</option>`).join('')}</select>${t === 'json' ? `<textarea class="inp edv" rows="3" style="font-family:monospace;font-size:12px">${esc(JSON.stringify(v, null, 1))}</textarea>` : t === 'booleen' ? `<select class="inp edv"><option value="true" ${v ? 'selected' : ''}>Vrai</option><option value="false" ${!v ? 'selected' : ''}>Faux</option></select>` : `<input class="inp edv" value="${esc(v == null ? '' : String(v))}">`}<button type="button" class="icon-btn" data-edx>${IC.x}</button></div>`; };
  const m = openModal({ title: `${isNew ? 'Nouveau document' : 'Modifier'} · ${esc(E.col)}`, wide: true, ok: 'Enregistrer', body: `<div class="fld"><label>Identifiant</label><input class="inp" id="edId" value="${esc(d.id || '')}" ${isNew ? 'placeholder="Vide = automatique"' : 'readonly'}></div><div id="edF">${Object.entries(d0).map(([k, v]) => champ(k, v)).join('')}</div><button type="button" class="btn btn-o btn-s" id="edAdd">${IC.plus} Ajouter un champ</button>${isNew ? '' : `<div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--line)"><button type="button" class="btn btn-d btn-s" id="edDel">${IC.trash} Supprimer ce document</button></div>`}`,
    onOk: async () => {
      const o = {}; try { m.querySelectorAll('.edrow').forEach(r => { const k = r.querySelector('.edk').value.trim(), t = r.querySelector('.edt').value, v = r.querySelector('.edv').value; if (!k) return; if (k in o) throw `Champ en double : ${k}`;
        o[k] = t === 'nombre' ? (() => { const n = Number(String(v).replace(',', '.')); if (v === '' || isNaN(n)) throw `« ${k} » doit être un nombre.`; return n; })() : t === 'booleen' ? v === 'true' : t === 'null' ? null : t === 'json' ? (() => { try { return JSON.parse(v); } catch { throw `« ${k} » : liste/objet mal écrit (JSON).`; } })() : v; }); } catch (e) { toast(e, 'bad'); return false; }
      const id = m.querySelector('#edId').value.trim() || uid(); if (id.includes('/')) { toast('Identifiant invalide (« / »).', 'bad'); return false; }
      if (isNew && (E.docs || []).some(x => x.id === id)) { toast('Cet identifiant existe déjà.', 'bad'); return false; }
      try { await ED.set(E.col, id, o); toast('Données enregistrées', 'ok'); S.D = {}; await ACT.edLoad(); } catch (e) { toast('Refusé : ' + e.message, 'bad'); return false; }
    } });
  const lier = () => m.querySelectorAll('[data-edx]').forEach(b => b.onclick = () => b.closest('.edrow').remove());
  lier(); m.querySelector('#edAdd').onclick = () => { m.querySelector('#edF').insertAdjacentHTML('beforeend', champ('', '')); lier(); };
  m.querySelector('#edF').addEventListener('change', e => { if (!e.target.classList.contains('edt')) return; const row = e.target.closest('.edrow'), t = e.target.value, old = row.querySelector('.edv'); const n = document.createElement(t === 'json' ? 'textarea' : t === 'booleen' ? 'select' : 'input'); n.className = 'inp edv'; if (t === 'json') { n.rows = 3; n.value = '[]'; } else if (t === 'booleen') n.innerHTML = '<option value="true">Vrai</option><option value="false">Faux</option>'; else n.value = t === 'null' ? '' : old.value; old.replaceWith(n); });
  const del = m.querySelector('#edDel'); if (del) del.onclick = async () => { if (prompt(`Suppression définitive de ${E.col}/${d.id}. Tapez SUPPRIMER pour confirmer.`) !== 'SUPPRIMER') return; try { await ED.del(E.col, d.id); closeModal(); toast('Document supprimé', 'ok'); S.D = {}; await ACT.edLoad(); } catch (e) { toast('Refusé : ' + e.message, 'bad'); } };
};

// ===== Épreuve chronométrée et surveillée =====
// - Le chrono démarre à « Commencer » (heure enregistrée sur le serveur) et ne s'arrête plus : fermer ou recharger ne le remet pas à zéro.
// - Une seule tentative ; brouillon enregistré automatiquement ; envoi automatique à la fin du chrono.
// - Plein écran ; chaque sortie (autre onglet/appli, sortie du plein écran, retour arrière, rechargement) est comptée,
//   enregistrée et visible par le formateur ; au-delà du nombre toléré, envoi automatique.
// Limite technique : une page web ne peut pas bloquer physiquement le téléphone (bouton d'accueil, fermeture du navigateur) ;
// elle détecte et sanctionne la sortie.
const DUREE_DEF = 30, SORTIES_DEF = 2;
const dureeQ = q => +q?.duree || DUREE_DEF;
const finTentative = (q, r) => (+r?.debutMs || 0) + dureeQ(q) * 60000;
const repEnCours = (q, r) => !!r && r.statut === 'En cours' && Date.now() < finTentative(q, r);
const repRendue = (q, r) => !!r && !repEnCours(q, r);
const sortiesBadge = r => { const n = (r?.sorties || []).length; return n ? `<span class="b b-r" title="${esc((r.sorties || []).map(x => fDT(x.le) + ' · ' + x.type).join('\n'))}">${n} sortie(s)</span>` : '<span class="b b-v">0</span>'; };
let EXAM = null;
function reprendreExamen(D) {
  if (!isStudent() || EXAM) return;
  const r = (D.reponses || []).find(x => { const q = (D.quiz || []).find(y => y.id === x.quizId); return q && repEnCours(q, x); });
  if (r) { toast('Évaluation en cours : le chrono a continué pendant votre absence.', 'bad'); ACT.quizPasser({ id: r.quizId, reprise: true }); }
}
ACT.quizPasser = d => {
  const D = S.D, q = D.quiz.find(x => x.id === d.id); if (!q || EXAM) return;
  const id = repId(q.id, S.user.email);
  let r = (D.reponses || []).find(x => x.quizId === q.id);
  if (r && !repEnCours(q, r)) { toast('Cette évaluation est déjà rendue.', 'bad'); return; }
  if (r) return lancerExamen(q, r, true);
  confirmBox(`<b>${esc(q.titre)}</b><br><br>⏱ Chrono : <b>${dureeQ(q)} minutes</b>. Il démarre dès que vous cliquez et <b>ne s'arrête plus</b>.<br>📵 Restez sur cette page jusqu'à la fin. Toute sortie (autre onglet, autre application, retour, fermeture) est enregistrée et signalée au formateur. ${+q.sorties > 0 ? `Au-delà de <b>${+q.sorties} sortie(s)</b>, vos réponses sont envoyées automatiquement.` : '<b>La première sortie envoie automatiquement vos réponses.</b>'}<br>🔁 Une seule tentative.<br><br>Vérifiez votre connexion et votre batterie avant de commencer.`, async () => {
    const debutMs = Date.now();
    r = { id, quizId: q.id, formationId: q.formationId, email: S.user.email, statut: 'En cours', debutMs, debutLe: new Date(debutMs).toISOString(), reponses: [], sorties: [] };
    try { await DB.set('reponses', id, { ...r }); } catch (e) { toast('Impossible de démarrer (connexion ?) : ' + e.message, 'bad'); return; }
    D.reponses = [...(D.reponses || []).filter(x => x.id !== id), r];
    lancerExamen(q, r, false);
  }, 'Commencer le chrono', 'btn-p');
};
function lancerExamen(q, r, reprise) {
  const tol = q.sorties ?? SORTIES_DEF, fin = finTentative(q, r);
  const qs = (q.questions || []).map((x, i) => {
    const prev = r.reponses?.[i];
    const head = `<div style="display:flex;gap:8px;margin-bottom:8px"><b>Q${i + 1}.</b><div style="flex:1">${x.type === 'trou' ? 'Complétez :' : esc(x.enonce)}</div><span class="b b-p">${x.points || 1} pt</span></div>`;
    let f = '';
    if (x.type === 'qcm' || x.type === 'vf') f = (x.options || []).map((o, j) => `<label class="appel-row" style="cursor:pointer;gap:10px"><input type="radio" name="r${i}" value="${j}" ${String(prev) === String(j) ? 'checked' : ''}> ${esc(o)}</label>`).join('');
    else if (x.type === 'multi') f = `<div class="small muted">Plusieurs réponses possibles.</div>` + (x.options || []).map((o, j) => `<label class="appel-row" style="cursor:pointer;gap:10px"><input type="checkbox" name="r${i}" value="${j}" ${(prev || []).map(String).includes(String(j)) ? 'checked' : ''}> ${esc(o)}</label>`).join('');
    else if (x.type === 'trou') { let n = 0; f = `<div style="line-height:2.4">${esc(x.enonce).replace(/\[\[(\d+)\]\]/g, () => { const j = n++; return `<input class="inp" style="display:inline-block;width:150px;padding:6px 8px" data-trou="${i}" data-j="${j}" autocomplete="off" value="${esc(prev?.[j] || '')}">`; })}</div>`; }
    else if (x.type === 'lien') f = `<input class="inp" type="url" name="r${i}" placeholder="https:// (lien Google Drive, GitHub, Canva…)" value="${esc(prev || '')}">`;
    else f = `<textarea class="inp" rows="4" name="r${i}" placeholder="Votre réponse">${esc(prev || '')}</textarea>`;
    return `<div class="card" style="margin-bottom:12px"><div class="card-b">${head}${f}</div></div>`;
  }).join('');
  const ov = document.createElement('div'); ov.id = 'examen';
  ov.style.cssText = 'position:fixed;inset:0;z-index:9999;background:var(--bg);overflow:auto;-webkit-user-select:none;user-select:none';
  ov.innerHTML = `<div style="position:sticky;top:0;z-index:2;background:var(--violet,#3C1776);color:#fff;padding:12px 16px;display:flex;align-items:center;gap:12px;box-shadow:0 2px 10px rgba(0,0,0,.2)">
      <div style="flex:1;min-width:0"><div style="font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(q.titre)}</div><div style="font-size:12px;opacity:.85">Épreuve surveillée · sorties : <b id="exS">${(r.sorties || []).length}</b>/${tol}</div></div>
      <div style="text-align:right"><div style="font-size:11px;opacity:.85">Temps restant</div><div id="exT" style="font:700 24px/1 monospace">--:--</div></div></div>
    <div id="exW" style="display:none;margin:12px 16px 0" class="alert bad"></div>
    <div style="max-width:820px;margin:0 auto;padding:16px">${q.consignes ? `<div class="alert info">${IC.info}<div>${esc(q.consignes)}</div></div>` : ''}${qs}
      <div style="display:flex;gap:10px;justify-content:flex-end;padding:8px 0 40px"><span class="small muted" id="exSv" style="align-self:center"></span><button class="btn btn-g" id="exOk">Envoyer mes réponses</button></div></div>`;
  document.body.appendChild(ov);
  const lire = () => (q.questions || []).map((x, i) => {
    if (x.type === 'qcm' || x.type === 'vf') { const c = ov.querySelector(`[name="r${i}"]:checked`); return c ? +c.value : null; }
    if (x.type === 'multi') return [...ov.querySelectorAll(`[name="r${i}"]:checked`)].map(e => +e.value);
    if (x.type === 'trou') return [...ov.querySelectorAll(`[data-trou="${i}"]`)].map(e => e.value.trim());
    return (ov.querySelector(`[name="r${i}"]`)?.value || '').trim();
  });
  const st = { fini: false, timer: null, auto: null, derniere: 0, sorties: [...(r.sorties || [])], okArm: false };
  EXAM = st;
  const brouillon = async () => { if (st.fini) return; try { await DB.set('reponses', r.id, { reponses: lire(), majLe: new Date().toISOString() }); const el = ov.querySelector('#exSv'); if (el) el.textContent = 'Brouillon enregistré ' + new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }); } catch (e) { } };
  const nettoyer = () => {
    clearInterval(st.timer); clearInterval(st.auto);
    document.removeEventListener('visibilitychange', onVis); window.removeEventListener('blur', onBlur); document.removeEventListener('fullscreenchange', onFs);
    window.removeEventListener('beforeunload', onUnload); window.removeEventListener('popstate', onPop); document.removeEventListener('keydown', onKey, true);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => { });
    ov.remove(); EXAM = null;
  };
  const envoyer = async (auto, motif) => {
    if (st.fini) return; const reps = lire();
    if (!auto) {
      const vides = reps.filter(x => x == null || x === '' || (Array.isArray(x) && (!x.length || x.every(v => v === '')))).length;
      if (vides && !st.okArm) { st.okArm = true; toast(`${vides} question(s) sans réponse. Cliquez encore sur « Envoyer » pour confirmer.`, 'bad'); setTimeout(() => st.okArm = false, 6000); return; }
    }
    st.fini = true;
    const data = { reponses: reps, statut: 'Envoyé', soumisLe: new Date().toISOString(), auto: !!auto, motifEnvoi: motif || 'eleve', sorties: st.sorties };
    try { await DB.set('reponses', r.id, data); }
    catch (e) { st.fini = false; toast('Envoi impossible (connexion ?). Vos réponses restent enregistrées en brouillon ; réessayez.', 'bad'); return; }
    Object.assign(r, data); nettoyer();
    toast(motif === 'temps' ? 'Temps écoulé : vos réponses ont été envoyées.' : motif === 'sorties' ? 'Trop de sorties de la page : vos réponses ont été envoyées automatiquement.' : 'Réponses envoyées ✅', motif ? 'bad' : 'ok');
    rerender();
  };
  const sortie = (type) => {
    if (st.fini || Date.now() - st.derniere < 2000) return; st.derniere = Date.now();
    st.sorties.push({ le: new Date().toISOString(), type });
    ov.querySelector('#exS').textContent = st.sorties.length;
    DB.set('reponses', r.id, { sorties: st.sorties, reponses: lire(), majLe: new Date().toISOString() }).catch(() => { });
    if (st.sorties.length > tol) { envoyer(true, 'sorties'); return; }
    const w = ov.querySelector('#exW'); w.style.display = ''; w.innerHTML = `${IC.alert}<div><b>Sortie de l'épreuve détectée (${type}).</b> Elle est enregistrée et signalée au formateur. ${st.sorties.length >= tol ? '<b>Prochaine sortie : envoi automatique de vos réponses.</b>' : `Encore ${tol - st.sorties.length} sortie(s) tolérée(s).`}</div>`;
    pleinEcran();
  };
  const pleinEcran = () => { const el = document.documentElement; if (!document.fullscreenElement && el.requestFullscreen) el.requestFullscreen().catch(() => { }); };
  const onVis = () => { if (document.hidden) sortie('changement d\'onglet ou d\'application'); };
  const onBlur = () => setTimeout(() => { if (!document.hasFocus() && !st.fini) sortie('fenêtre quittée'); }, 300);
  const onFs = () => { if (!document.fullscreenElement && !st.fini) sortie('sortie du plein écran'); };
  const onUnload = e => { if (st.fini) return; brouillon(); e.preventDefault(); e.returnValue = 'Épreuve en cours : le chrono continue et la sortie sera enregistrée.'; return e.returnValue; };
  const onPop = () => { if (st.fini) return; history.pushState({ examen: 1 }, '', location.href); sortie('retour arrière'); };
  const onKey = e => { if (e.key === 'F5' || ((e.ctrlKey || e.metaKey) && ['r', 'w', 't', 'n', 'c', 'v', 'x', 'p', 'u'].includes(e.key.toLowerCase()))) { e.preventDefault(); e.stopPropagation(); } };
  ['copy', 'cut', 'paste', 'contextmenu', 'dragstart'].forEach(t => ov.addEventListener(t, e => e.preventDefault()));
  document.addEventListener('visibilitychange', onVis); window.addEventListener('blur', onBlur); document.addEventListener('fullscreenchange', onFs);
  window.addEventListener('beforeunload', onUnload); window.addEventListener('popstate', onPop); document.addEventListener('keydown', onKey, true);
  history.pushState({ examen: 1 }, '', location.href);
  ov.querySelector('#exOk').onclick = () => envoyer(false);
  ov.addEventListener('change', () => { clearTimeout(st.deb); st.deb = setTimeout(brouillon, 1500); });
  ov.addEventListener('input', () => { clearTimeout(st.deb); st.deb = setTimeout(brouillon, 4000); });
  st.auto = setInterval(brouillon, 20000);
  const tick = () => { const sec = Math.max(0, Math.round((fin - Date.now()) / 1000)); const el = ov.querySelector('#exT'); if (el) { el.textContent = `${Math.floor(sec / 60)}:${pad(sec % 60)}`; el.style.color = sec <= 60 ? '#ffb4b4' : ''; } if (!sec) envoyer(true, 'temps'); };
  tick(); st.timer = setInterval(tick, 1000);
  // Reprise : une seule sortie comptée (la fermeture a souvent déjà été enregistrée juste avant)
  if (reprise) { const der = st.sorties[st.sorties.length - 1]; if (!der || Date.now() - new Date(der.le).getTime() > 15000) sortie('page fermée ou rechargée'); else { const w = ov.querySelector('#exW'); w.style.display = ''; w.innerHTML = `${IC.alert}<div><b>Vous avez quitté l'épreuve</b> : la sortie est enregistrée et le chrono a continué.</div>`; } }
  if (st.fini) return;
  pleinEcran();
}

// ------------------------------------------------------------
// 9. CONNEXION
// ------------------------------------------------------------

// ---------- Connexion : vague de points animée (canvas léger, pas de vidéo : économise les données mobiles) ----------
const Vague = {
  raf: 0,
  lancer() {
    const c = $('#vague'); if (!c || this.raf) return;
    const x = c.getContext('2d'), fixe = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const taille = () => { c.width = c.clientWidth * dpr; c.height = c.clientHeight * dpr; };
    taille(); if (this.rs) removeEventListener('resize', this.rs); this.rs = taille; addEventListener('resize', taille);
    const L = innerWidth < 600 ? 18 : 22, P = innerWidth < 600 ? 40 : 80;
    const dessin = t => {
      const W = c.width, H = c.height; x.clearRect(0, 0, W, H);
      for (let i = 0; i < L; i++) {
        const etroit = W / dpr < 700, k = i / (L - 1), y0 = H * (0.07 + k * (etroit ? 0.26 : 0.27)), amp = H * (etroit ? 0.025 + 0.05 * k : 0.035 + 0.065 * k), ray = (0.8 + 1.9 * k) * dpr;
        const r = Math.round(156 + (194 - 156) * (1 - k)), g = Math.round(240 - 70 * (1 - k)), b = Math.round(106 + 149 * (1 - k));
        x.fillStyle = `rgba(${r},${g},${b},${0.22 + 0.7 * k})`;
        for (let j = 0; j <= P; j++) {
          const u = j / P, px = u * W;
          const py = y0 + Math.sin(u * 6.2 + t * 0.0006 + i * 0.35) * amp + Math.sin(u * 2.1 - t * 0.0004 + i * 0.2) * amp * 0.6;
          x.beginPath(); x.arc(px, py, ray, 0, 6.283); x.fill();
        }
      }
    };
    if (fixe) { dessin(4000); return; }
    let avant = 0;
    const boucle = t => { if ($('#login').classList.contains('hidden') || document.hidden) { this.raf = 0; return; } if (t - avant >= 33) { avant = t; dessin(t); } this.raf = requestAnimationFrame(boucle); };
    this.raf = requestAnimationFrame(boucle);
  },
  arreter() { cancelAnimationFrame(this.raf); this.raf = 0; if (this.rs) removeEventListener('resize', this.rs); }
};
document.addEventListener('visibilitychange', () => { if (!document.hidden && !$('#login').classList.contains('hidden')) Vague.lancer(); });
/* Entrées « appear » : l'élément garde son état final une fois animé ; si aucune animation ne tourne, tout est affiché */
function entrees(racine) {
  const E = racine.querySelectorAll('.appear');
  E.forEach(el => el.addEventListener('animationend', e => { if (e.target === el) el.classList.add('is-in'); }, { once: true }));
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const ok = [...E].some(el => (el.getAnimations ? el.getAnimations() : []).some(a => a.playState === 'running' || a.playState === 'finished'));
    if (!ok) E.forEach(el => el.classList.add('is-in'));
  }));
  setTimeout(() => E.forEach(el => el.classList.add('is-in')), 2600);
}
function showLogin(err) {
  finSplash(); $('#fabDesk')?.remove(); fermerActions();
  $('#loader').classList.add('hidden');
  setTimeout(() => { Vague.lancer(); if (!showLogin.vu) { showLogin.vu = true; entrees($('#login')); } else $('#login').querySelectorAll('.appear').forEach(el => el.classList.add('is-in')); }, 0); $('#app').classList.add('hidden'); $('#login').classList.remove('hidden');
  $('#loginErr').innerHTML = err ? `<div class="err">${err}</div>` : '';
}
async function enterApp(user, role) {
  S.apercu = null; S.reel = null;
  const ap = role === 'president' ? apercuLire() : null;
  if (ap && ROLES[ap.role] && ap.role !== 'president') { S.reel = { user, role }; S.apercu = ap; if (ap.email) user = { ...user, email: ap.email, nom: ap.nom || ap.email }; role = ap.role; }
  S.user = user; S.role = role; S.roleBase = role; S.D = {}; S.navUni = null;
  $('#whoName').textContent = user.nom; $('#whoRole').textContent = ROLES[role]; $('#rolePill').textContent = ROLES[role];
  $('#demoPill').classList.toggle('hidden', !DEMO);
  buildNav();
  $('#login').classList.add('hidden'); $('#loader').classList.add('hidden'); $('#app').classList.remove('hidden'); Vague.arreter();
  await render(); finSplash();
  const n = unreadCount();
  let dejaVu = false; try { dejaVu = sessionStorage.getItem('cvpba-notif-toast') === '1'; sessionStorage.setItem('cvpba-notif-toast', '1'); } catch { }
  if (n && !dejaVu) toast(`Vous avez ${n} notification(s) non lue(s)`);
}
const REFUS_LISTE = `Accès refusé : vous ne figurez pas sur la liste des étudiants actifs de la CVPB. Rapprochez-vous de la Responsable des encaissements ou du Secrétariat général.`;
async function resolveRole(email, displayName) {
  email = lower(email);
  if (CONFIG.superAdmins.map(lower).includes(email)) return { user: { email, nom: displayName || 'Président' }, role: 'president' };
  // 1) Personnel : compte CVPB Manager avec un rôle Académie
  const u = await DB.get('users', email).catch(() => null);
  if (u) {
    const L = acaRoles(u);
    if (L.length) {
      // un responsable peut aussi être apprenant d'une formation : il garde alors un espace « Étudiant »
      const a = await DB.get('apprenants', email).catch(() => null);
      if (a && a.statut !== 'Abandon') { const e = await DB.get('etudiants', a.matricule).catch(() => null); if (e && e.statut === 'Actif' && e.acadFerme !== true) L.push('etudiant'); }
      const r = espaceChoisi(L);
      return { user: { email, nom: r === 'etudiant' ? (u.nom || displayName) : (u.nom || displayName), comm: estComm(u), roles: L, fonctions: u.fonctions || [] }, role: r };
    }
    if (u.actif === false) throw new Error('Votre compte CVPB Manager est désactivé.');
  }
  // 2) Étudiant : doit être rattaché à l'Académie ET figurer « Actif » dans la liste etudiants de CVPB Manager
  const a = await DB.get('apprenants', email).catch(() => null);
  if (!a) throw new Error(u ? 'Votre rôle dans CVPB Manager ne donne pas accès à la CVPB Académie.' : `Le compte <b>${esc(email)}</b> n'est rattaché à aucun étudiant de la CVPB Académie. ${REFUS_LISTE}`);
  const e = await DB.get('etudiants', a.matricule).catch(() => null);
  if (!e || e.statut !== 'Actif') throw new Error(REFUS_LISTE);
  if (e.acadFerme === true) throw new Error(`Votre espace CVPB Académie est <b>fermé pour mensualités impayées</b>. Il sera rouvert automatiquement dès que votre paiement sera enregistré par la Responsable des encaissements.`);
  if (a.statut === 'Abandon') throw new Error('Votre inscription à l\'Académie est clôturée. Contactez le Responsable Formation.');
  return { user: { email, nom: e.nom }, role: 'etudiant' };
}


// ------------------------------------------------------------
// CENTRE DES INTERFACES : changer d'application ou « voir comme » (Président, lecture seule)
// ------------------------------------------------------------
const ROLE_ICO = { vp: '🛡️', sg: '📜', resp_formation: '🎓', resp_suivi: '🤝', formateur: '🧑‍🏫', encaissement: '💰', caisse: '🏦', communication: '📣', etudiant: '🎒' };
const ROLE_SOUS = { vp: 'Lecture de tout, sans modifier', sg: 'Membres, annonces, calendrier', resp_formation: 'Formations, séances, quiz', resp_suivi: 'Suivi, aides, assiduité', formateur: 'Ses formations, appel, notes', encaissement: 'Paiements des apprenants', caisse: 'Situation financière', communication: 'Informations et annonces', etudiant: 'Ce que voit un apprenant' };
const quitterApercu = () => { try { sessionStorage.removeItem(APK); } catch { } location.hash = '#/home'; location.reload(); };
const lancerApercu = (role, p) => { try { sessionStorage.setItem(APK, JSON.stringify({ role, email: p?.email || null, nom: p?.nom || null })); } catch { } location.hash = '#/home'; location.reload(); };
window.CVPB_APERCU = () => S.apercu ? { texte: `${ROLES[S.apercu.role]}${S.apercu.nom ? ' · ' + S.apercu.nom : ''}`, quitter: quitterApercu } : null;
window.CVPB_INTERFACES = async () => {
  const reel = S.reel?.role || S.role;
  const cfg = { intro: reel === 'president' ? 'Ouvrez une autre application, ou voyez l\'interface d\'un autre rôle exactement comme la personne la voit (lecture seule).' : `Vous êtes connecté en tant que « ${ROLES[S.role]} ». Ouvrez l'autre application CVPB avec le même compte UVCI.`,
    apps: [{ nom: 'CVPB Académie', sous: 'Formations, séances, notes, assiduité', ico: '🎓', ici: true }, { nom: 'CVPB Manager', sous: 'Registre, caisse, suivi, tutorat, équipe', ico: '🗂️', url: CONFIG.urlManager || '../cvpb-gestion/' }], groupes: [] };
  const mes = S.reel?.user?.roles || S.user?.roles || [];
  if (reel !== 'president' && mes.length > 1) {
    cfg.intro = 'Vous cumulez plusieurs fonctions avec un seul compte : choisissez l\'espace à afficher, ou ouvrez l\'autre application CVPB.';
    const st = mes.filter(r => r !== 'etudiant'), uni = unifieA();
    cfg.groupes.push({ titre: 'Mes espaces', note: 'Par défaut, toutes vos fonctions sont réunies dans un seul menu. Vous pouvez aussi n\'en afficher qu\'une.', items: [
      ...(st.length > 1 ? [{ nom: 'Toutes mes fonctions', sous: st.map(r => ROLES[r]).join(' + '), ico: '✦', actif: uni, appliquer: () => changerEspace('__tout') }] : []),
      ...mes.map(r => ({ nom: ROLES[r] + (st.length > 1 && r !== 'etudiant' ? ' seulement' : ''), sous: ROLE_SOUS[r] || 'Espace de travail', ico: ROLE_ICO[r] || '◈', actif: !uni && S.role === r, appliquer: () => changerEspace(r) }))] });
  }
  if (reel !== 'president') return cfg;
  const items = [{ nom: 'Ma vue · Président', sous: 'Tous les écrans, avec droit de modification', ico: '👑', actif: !S.apercu, appliquer: () => quitterApercu() }];
  const staffDe = async role => { const U = await DB.list('users').catch(() => []); return U.filter(u => role === 'communication' ? estComm(u) : acaRoles(u).includes(role)).map(u => ({ email: lower(u.email || u.id), nom: u.nom || u.email || u.id, sous: u.email || u.id })).sort((a, b) => a.nom.localeCompare(b.nom, 'fr')); };
  const apprenantsListe = async () => { const [A, E] = await Promise.all([DB.list('apprenants').catch(() => []), DB.list('etudiants').catch(() => [])]); return A.map(a => mergeApp(a, E.find(e => e.id === a.matricule))).filter(a => a.statut !== 'Abandon').map(a => ({ email: lower(a.email || a.id), nom: a.nom || a.email || a.id, sous: [a.niveau, a.matricule].filter(Boolean).join(' · ') })).sort((a, b) => a.nom.localeCompare(b.nom, 'fr')); };
  for (const r of ['vp', 'sg', 'resp_formation', 'resp_suivi', 'formateur', 'encaissement', 'caisse', 'communication', 'etudiant'])
    items.push({ nom: ROLES[r], sous: ROLE_SOUS[r], ico: ROLE_ICO[r], actif: S.apercu?.role === r, sansPersonne: r !== 'etudiant' && r !== 'formateur', choisir: r === 'etudiant' ? apprenantsListe : () => staffDe(r),
      note: r === 'etudiant' ? 'Choisissez l\'apprenant dont vous voulez voir l\'espace : formations, notes, paiements et aides tels qu\'il les voit.' : undefined, appliquer: p => lancerApercu(r, p) });
  cfg.groupes.push({ titre: 'Voir comme…', note: 'Aperçu en lecture seule : vous ne pouvez rien modifier ni envoyer pendant l\'aperçu.', items });
  return cfg;
};

async function initFirebase() {
  const v = '10.12.2', base = `https://www.gstatic.com/firebasejs/${v}/`;
  const [appM, authM, fsM] = await Promise.all([import(base + 'firebase-app.js'), import(base + 'firebase-auth.js'), import(base + 'firebase-firestore.js')]);
  const app = appM.initializeApp(CONFIG.firebase);
  S.fb = { app, auth: authM.getAuth(app), db: fsM.getFirestore(app), fs: fsM, authM };
  const { auth } = S.fb;
  const provider = new authM.GoogleAuthProvider(); provider.setCustomParameters({ hd: CONFIG.allowedDomain, prompt: 'select_account' });
  $('#btnGoogle').onclick = async () => {
    $('#loginErr').innerHTML = '';
    try { await authM.signInWithPopup(auth, provider); }
    catch (e) { if (['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment', 'auth/cancelled-popup-request'].includes(e.code)) await authM.signInWithRedirect(auth, provider); else if (e.code !== 'auth/popup-closed-by-user') showLogin('Connexion impossible : ' + esc(e.message)); }
  };
  $('#btnOut').onclick = () => authM.signOut(auth);
  authM.getRedirectResult(auth).catch(() => { });
  authM.onAuthStateChanged(auth, async user => {
    if (!user) { S.user = null; return showLogin(); }
    const email = lower(user.email);
    if (!email.endsWith('@' + lower(CONFIG.allowedDomain))) { await authM.signOut(auth); return showLogin(`Seuls les comptes <b>@${CONFIG.allowedDomain}</b> sont autorisés.`); }
    try { const r = await resolveRole(email, user.displayName); await enterApp(r.user, r.role); }
    catch (e) { await authM.signOut(auth); showLogin(e.message); }
  });
}

function initDemo() {
  DemoDB.load();
  const picks = [['president', 'Président'], ['vp', 'Vice-président'], ['sg', 'Secrétaire général'], ['resp_formation', 'Resp. Formation'], ['resp_suivi', 'Resp. Suivi & Accomp.'], ['formateur', 'Formateur'], ['encaissement', 'Resp. Encaissements'], ['caisse', 'Resp. Caisse'], ['communication', 'Commission Communication'], ['etudiant', 'Étudiant'], ['horsliste', 'Étudiant retiré de la liste'], ['inconnu', 'Étudiant inconnu']];
  $('#demoBox').classList.remove('hidden');
  $('#demoGrid').innerHTML = picks.map(([r, l]) => `<button data-r="${r}">${l}</button>`).join('');
  $('#demoGrid').onclick = async e => {
    const b = e.target.closest('button'); if (!b) return;
    const r = b.dataset.r;
    const ROLE_DEMO = { president: 'president', vp: 'vicepresident', sg: 'secretaire', resp_formation: 'formation', resp_suivi: 'accompagnement', formateur: 'pedagogie', encaissement: 'encaissement', caisse: 'caisse' };
    const email = r === 'communication' ? DemoDB.data.users.find(u => (u.commissions || []).includes('COMMUNICATION') && u.role === 'membre').id : r === 'etudiant' ? DemoDB.data.apprenants[1].id : r === 'horsliste' ? DemoDB.data.apprenants[11].id : r === 'inconnu' ? 'etudiant.inconnu@' + CONFIG.allowedDomain : DemoDB.data.users.find(u => u.role === ROLE_DEMO[r]).id;
    try { const x = await resolveRole(email); localStorage.setItem('cvpba_demo_who', email); await enterApp(x.user, x.role); } catch (err) { localStorage.removeItem('cvpba_demo_who'); showLogin(err.message); }
  };
  $('#btnGoogle').onclick = () => showLogin('Mode démonstration : Firebase n\'est pas encore configuré (voir <b>config.js</b>). Choisissez un profil ci-dessous.');
  $('#btnOut').onclick = () => { localStorage.removeItem('cvpba_demo_who'); S.user = null; location.hash = ''; showLogin(); };
  const who = localStorage.getItem('cvpba_demo_who');
  if (who) resolveRole(who).then(x => enterApp(x.user, x.role)).catch(() => showLogin()); else showLogin();
}

$('#btnAide').onclick = () => menuVisite();
$('#scrim').onclick = () => toggleSide(false);
$('#btnBell').onclick = () => go(isStudent() || navMoi().includes('notifications') ? 'notifications' : 'home');
if (DEMO) initDemo(); else initFirebase().catch(e => showLogin('Erreur de chargement de Firebase : ' + esc(e.message)));

// ============================================================
// 8 ter. SÉANCES, ASSIDUITÉ ET CERTIFICATS · v27
// Les cours en ligne (aca_lecons, aca_avancement) sont retirés : leurs données restent en lecture seule, le temps de les archiver.
// Les certificats déjà délivrés sont conservés (aca_certificats/{email}__{formation}).
// Certificat = assiduité minimale (Paramètres, à définir par la Présidence) + moyenne minimale ; délivré à la main par le Président, le Responsable Formation ou le Responsable Suivi.
// ============================================================
const certDe = (D, email, fid) => (D.certificats || []).find(c => c.email === email && c.formationId === fid) || null;
const certifSeuil = st => (st?.certifAssiduite == null || st.certifAssiduite === '') ? null : Math.min(100, Math.max(1, +st.certifAssiduite));
function eligibiliteCertif(D, email, fid) {
  const seuil = certifSeuil(D.settings), p = presStats(D, email, fid), b = bulletinFormation(D, email, fid), min = +D.settings.noteMin || 10;
  const okA = seuil != null && p.total > 0 && p.taux != null && p.taux >= seuil, evalue = b.nbEval > 0, okM = !evalue || (b.complet && b.moy != null && b.moy >= min);
  return { seuil, min, p, b, okA, evalue, okM, ok: okA && okM };
}

// ---------- CERTIFICAT ----------
function certHTML(c, D) {
  const f2 = m => m == null ? '' : String(m.toFixed(2)).replace('.', ',');
  return `<div class="cert"><div class="cert-in">
    <img src="logo.png" alt="" width="72" height="72" class="cert-logo">
    <div class="cert-org">Communauté Virtuelle de Port-Bouët · CVPB Académie</div>
    <h1>Certificat de réussite</h1>
    <p class="cert-l">décerné à</p>
    <div class="cert-nom">${esc(c.nom)}</div>
    <p class="cert-l">${c.assiduite != null ? 'pour avoir suivi avec assiduité, en séances en ligne et en présentiel, la formation' : 'pour avoir suivi et validé la formation'}</p>
    <div class="cert-f">${esc(c.formationTitre)}</div>
    <p class="cert-d">${[c.assiduite != null ? `Assiduité : ${esc(c.assiduite)} %` : c.lecons ? `Leçons terminées : ${esc(c.lecons)}` : '', c.moyenne != null ? `Moyenne : ${f2(c.moyenne)}/20` : '', `Année ${esc(D.settings.annee || '')}`].filter(Boolean).join(' · ')}</p>
    <div class="cert-sg"><div><span></span>La Présidence de la CVPB</div><div><span></span>Le Responsable Formation</div></div>
    <div class="cert-pied">Délivré le ${fDate(c.date)} · Certificat n° <b>${esc(c.numero)}</b><br>Authenticité vérifiable auprès de la CVPB Académie à partir de ce numéro.</div>
  </div></div>`;
}
ACT.certVoir = d => {
  const D = S.D, c = (D.certificats || []).find(x => x.id === d.id); if (!c) return;
  openModal({ title: 'Certificat', wide: true, noFooter: true, body: `<div class="no-print" style="margin-bottom:10px"><button class="btn btn-p" data-act="certImprimer">Imprimer / enregistrer en PDF</button></div>${certHTML(c, D)}` });
};
ACT.certImprimer = () => {
  const src = document.querySelector('.modal .cert'); if (!src) return;
  document.getElementById('certPrint')?.remove();
  const box = document.createElement('div'); box.id = 'certPrint'; box.innerHTML = src.outerHTML; document.body.appendChild(box);
  document.body.classList.add('imprime-cert');
  const fin = () => { document.body.classList.remove('imprime-cert'); box.remove(); window.removeEventListener('afterprint', fin); };
  window.addEventListener('afterprint', fin); window.print();
};

// ---------- ESPACE APPRENANT : MES SÉANCES ----------
function certChecklist(D, f) {
  const me = S.user.email, e = eligibiliteCertif(D, me, f.id), c = certDe(D, me, f.id), f2 = m => m == null ? '—' : m.toFixed(2).replace('.', ',');
  const li = (ok, txt) => `<li class="${ok ? 'ok' : ''}"><span>${ok ? '✓' : '○'}</span>${txt}</li>`;
  const taux = e.p.taux == null ? '—' : e.p.taux + ' %';
  return `<div class="cr-cert"><h4>${esc(f.titre)}</h4><ul class="cr-chk">
    ${li(e.okA, e.seuil == null ? `Assiduité : <b>${taux}</b> · le minimum sera communiqué par la CVPB Académie` : `Assiduité : <b>${taux}</b> (minimum ${e.seuil} %)`)}
    ${e.evalue ? li(e.okM, `Formation validée au bulletin : moyenne <b>${f2(e.b.moy)}/20</b> (minimum ${e.min}/20)${e.b.complet ? '' : ' · bulletin pas encore complet'}`) : li(true, 'Aucune évaluation notée dans cette formation')}
  </ul>${c ? `<button class="btn btn-p" data-act="certVoir" data-id="${esc(c.id)}">Voir mon certificat</button>` : e.ok ? `<div class="alert info" style="margin:0">${IC.info}<div>Vous remplissez les conditions. Votre certificat sera délivré par la CVPB Académie : vous serez notifié(e).</div></div>` : '<p class="small muted" style="margin:0">Quand les conditions ci-dessus sont remplies, le certificat est délivré par la CVPB Académie.</p>'}</div>`;
}
function carteSeance(D, s) {
  const t = TODAY(), m = modeDe(s), lien = lienSeance(D, s), d = toD(s.date), jour = s.date === t, passe = s.date < t;
  let lieu = '';
  if (m === 'meet') lieu = !lien ? `<p class="small muted">Le lien Meet n'est pas encore communiqué.</p>` : jour ? `<a class="btn btn-p bt-anim" href="${esc(lien)}" target="_blank" rel="noopener noreferrer">${IC_VID} Rejoindre la séance Meet</a><p class="small muted">Ne partagez pas ce lien : il est réservé aux inscrits.</p>` : passe ? '' : `<p class="small muted">Le lien Meet s'affiche ici le jour de la séance.</p>`;
  else if (m === 'presentiel') lieu = s.lieu ? `<div class="sc-lieu">${IC_PIN}<div><b>${esc(s.lieu)}</b></div></div><button class="btn btn-o btn-s" data-act="copier" data-t="${esc(s.lieu)}">Copier l'adresse</button>` : `<p class="small muted">Le lieu sera communiqué.</p>`;
  return `<div class="card sc-card"><div class="card-b"><div class="spread" style="gap:10px;align-items:flex-start"><div class="date-box"><b>${d.getDate()}</b><small>${d.toLocaleDateString('fr-FR', { month: 'short' })}</small></div><div style="flex:1;min-width:0"><div class="t strong">${esc(s.theme || 'Séance')}</div><div class="small muted">${esc(fName(D, s.formationId))}${s.heure ? ' · ' + esc(s.heure) : ''}</div></div>${modeBadge(s)}</div><div class="sc-lieu-b">${lieu}</div></div></div>`;
}
PAGES.messeances = D => {
  const me = S.user.email, a = D.apprenants[0] || {}, t = TODAY(), fids = a.formations || [], fs = D.formations.filter(f => fids.includes(f.id));
  const ss = D.seances.filter(s => fids.includes(s.formationId));
  const avenir = ss.filter(s => s.date >= t && s.statut !== 'Annulée' && s.statut !== 'Tenue').sort((x, y) => (x.date + (x.heure || '')).localeCompare(y.date + (y.heure || '')));
  const annulees = ss.filter(s => s.date >= t && s.statut === 'Annulée');
  const map = {}; D.presences.forEach(x => map[x.seanceId] = x.statut);
  const passees = ss.filter(s => s.statut === 'Tenue').sort((x, y) => y.date.localeCompare(x.date)).slice(0, 6);
  return `<div class="sec-h"><h3>Prochaines séances</h3></div>
  ${avenir.length ? `<div class="grid g2">${avenir.slice(0, 6).map(s => carteSeance(D, s)).join('')}</div>` : `<div class="card">${empty('Aucune séance programmée pour le moment.', IC.cal)}</div>`}
  ${annulees.map(s => `<div class="alert bad" style="margin-top:12px">${IC.alert}<div><b>Séance annulée :</b> ${esc(s.theme || '')} · ${esc(fName(D, s.formationId))} · ${fDate(s.date)}</div></div>`).join('')}
  <div class="sec-h"><h3>Ma présence</h3><a href="#/mesformations">Tout l'historique</a></div>
  <div class="card tbl-wrap"><table><thead><tr><th>Date</th><th>Séance</th><th>Ma présence</th></tr></thead><tbody>${passees.map(s => `<tr><td>${fShort(s.date)}</td><td>${esc(s.theme || '—')} ${modeBadge(s)}<div class="small muted">${esc(fName(D, s.formationId))}</div></td><td>${s.aValider && s.source !== 'mgr' ? '<span class="b b-o">En attente de validation</span>' : map[s.id] ? `<span class="b ${PRES_BADGE[map[s.id]]}">${PRES_LABEL[map[s.id]]}</span>` : '<span class="b b-g">—</span>'}</td></tr>`).join('') || '<tr><td colspan="3" class="center muted">Aucune séance tenue pour le moment</td></tr>'}</tbody></table></div>
  <div class="sec-h"><h3>Mon certificat</h3></div>
  ${fs.length ? `<div class="grid g2">${fs.filter(f => f.source !== 'mgr').map(f => `<div class="card"><div class="card-b">${certChecklist(D, f)}</div></div>`).join('')}</div>` : `<div class="card">${empty('Vous n\'êtes inscrit à aucune formation.', IC.book)}</div>`}`;
};
ACT.copier = d => { try { navigator.clipboard.writeText(d.t); toast('Adresse copiée', 'ok'); } catch { toast('Copie impossible sur cet appareil.', 'bad'); } };

// ---------- ESPACE FORMATEURS / RESPONSABLES : CERTIFICATS ----------
PAGES.cours = D => {
  const fs = myFormations(D).filter(f => f.source !== 'mgr'); if (!fs.length) return `${roBanner()}<div class="card">${empty('Aucune formation disponible.', IC.book)}</div>`;
  if (!fs.some(f => f.id === S.cfSel)) S.cfSel = fs[0].id;
  const f = fs.find(x => x.id === S.cfSel);
  return `${roBanner()}<div class="toolbar"><select class="inp" style="max-width:300px" id="cfSel">${fs.map(x => `<option value="${x.id}" ${x.id === f.id ? 'selected' : ''}>${esc(x.titre)}</option>`).join('')}</select></div>${coursCertificats(D, f)}`;
};
document.addEventListener('change', e => { if (e.target.id === 'cfSel') { S.cfSel = e.target.value; render(); } });
function coursCertificats(D, f) {
  const ins = enrolled(D, f.id), ed = can('cours') && ['president', 'resp_formation', 'resp_suivi'].includes(S.role), seuil = certifSeuil(D.settings);
  const rows = ins.map(a => ({ a, e: eligibiliteCertif(D, a.id, f.id), c: certDe(D, a.id, f.id) })), pret = rows.filter(x => x.e.ok && !x.c);
  const f2 = m => m == null ? '—' : m.toFixed(2).replace('.', ',');
  return `<div class="alert ${seuil == null ? 'warn' : 'info'}" style="margin-bottom:14px">${seuil == null ? IC.alert : IC.info}<div>${seuil == null ? '<b>Assiduité minimale non définie.</b> Tant que la Présidence ne l\'a pas fixée dans <b>Paramètres</b>, personne n\'est éligible. ' : `Un apprenant est <b>éligible</b> quand son assiduité est d\'au moins <b>${seuil} %</b> (séances validées) `}${seuil == null ? '' : `et que la formation est <b>validée au bulletin</b> (bulletin complet, moyenne d\'au moins ${D.settings.noteMin ?? 10}/20) si elle comporte des évaluations. `}Le certificat est délivré à la main par la CVPB Académie : l'apprenant est notifié.</div></div>
  <div class="toolbar no-print"><input class="inp" id="certNum" style="max-width:260px" placeholder="Vérifier un n° de certificat"><button class="btn btn-o" data-act="certVerif">Vérifier</button><span class="sp"></span>${ed && pret.length ? `<button class="btn btn-p" data-act="certTous">Délivrer aux ${pret.length} éligible(s)</button>` : ''}</div>
  <div class="card tbl-wrap"><table><thead><tr><th>Apprenant</th><th>Assiduité</th><th>Moyenne</th><th>Statut</th><th class="right"></th></tr></thead><tbody>${rows.map(({ a, e, c }) => `<tr><td><div class="strong">${esc(a.nom)} ${esc(a.prenoms)}</div><div class="small muted">${esc(a.matricule || '')}</div></td><td>${e.p.taux == null ? '<span class="muted">—</span>' : `<span class="b ${e.okA ? 'b-v' : 'b-g'}">${e.p.taux} %</span>`} <span class="small muted">${e.p.P + e.p.R}/${e.p.total}</span></td><td>${e.evalue ? `${f2(e.b.moy)}${e.b.complet ? '' : ' <span class="small muted">(provisoire)</span>'}` : '<span class="muted">sans évaluation</span>'}</td><td>${c ? `<span class="b b-v">Délivré</span><div class="small muted">${esc(c.numero)} · ${fShort(c.date)}</div>` : e.ok ? '<span class="b b-o">Éligible</span>' : '<span class="b b-g">Pas encore</span>'}</td><td class="right" style="white-space:nowrap">${c ? `<button class="btn btn-o btn-s" data-act="certVoir" data-id="${esc(c.id)}">Voir</button>` : ''}${ed && e.ok && !c ? `<button class="btn btn-g btn-s" data-act="certDeliver" data-em="${esc(a.id)}">Délivrer</button>` : ''}${ed && c && S.role === 'president' ? ` <button class="btn btn-d btn-s" data-act="certDel" data-id="${esc(c.id)}" aria-label="Retirer le certificat">${IC.trash}</button>` : ''}</td></tr>`).join('') || `<tr><td colspan="5" class="center muted">Aucun apprenant inscrit</td></tr>`}</tbody></table></div>`;
}
async function delivrerCertificat(D, a, fid) {
  const e = eligibiliteCertif(D, a.id, fid); if (!e.ok || certDe(D, a.id, fid)) return false;
  const seq = 1 + Math.max(0, ...(D.certificats || []).map(c => +String(c.numero || '').split('-').pop() || 0));
  const doc = { email: a.id, matricule: a.matricule || '', nom: `${a.nom} ${a.prenoms}`.trim(), formationId: fid, formationTitre: fName(D, fid), numero: `CVPB-ACA-${String(D.settings.annee || '').slice(0, 4)}-${String(seq).padStart(4, '0')}`, date: TODAY(), moyenne: e.b.moy ?? null, assiduite: e.p.taux, seances: `${e.p.P + e.p.R}/${e.p.total}`, delivrePar: S.user.email };
  const id = `${a.id}__${fid}`;
  await DB.set('certificats', id, doc); (D.certificats = D.certificats || []).push({ ...doc, id });
  await notify(a.id, 'cours', 'Certificat délivré 🎓', `Félicitations ! Votre certificat « ${doc.formationTitre} » est disponible dans « Mes séances » (n° ${doc.numero}).`);
  return true;
}
ACT.certDeliver = async d => { const D = S.D, a = D.apprenants.find(x => x.id === d.em); if (a && await delivrerCertificat(D, a, S.cfSel)) toast('Certificat délivré', 'ok'); render(); };
ACT.certTous = () => {
  const D = S.D, fid = S.cfSel, L = enrolled(D, fid).filter(a => eligibiliteCertif(D, a.id, fid).ok && !certDe(D, a.id, fid));
  confirmBox(`Délivrer ${L.length} certificat(s) pour « ${esc(fName(D, fid))} » ? Chaque apprenant est notifié.`, async () => { let n = 0; for (const a of L) if (await delivrerCertificat(D, a, fid)) n++; toast(`${n} certificat(s) délivré(s)`, 'ok'); render(); }, 'Délivrer', 'btn-g');
};
ACT.certDel = d => { const c = (S.D.certificats || []).find(x => x.id === d.id); if (c) confirmBox(`Retirer le certificat n° ${esc(c.numero)} de ${esc(c.nom)} ?`, async () => { await DB.remove('certificats', c.id); S.D.certificats = S.D.certificats.filter(x => x.id !== c.id); render(); }, 'Retirer'); };
ACT.certVerif = () => {
  const q = ($('#certNum')?.value || '').trim().toUpperCase(); if (!q) return toast('Saisissez un numéro de certificat.', 'bad');
  const c = (S.D.certificats || []).find(x => String(x.numero).toUpperCase() === q);
  openModal({ title: 'Vérification', noFooter: true, body: c ? `<div class="alert ok" style="margin-bottom:10px">${IC.check}<div><b>Certificat authentique</b></div></div><dl class="dl"><dt>Numéro</dt><dd>${esc(c.numero)}</dd><dt>Apprenant</dt><dd>${esc(c.nom)} · ${esc(c.matricule || '')}</dd><dt>Formation</dt><dd>${esc(c.formationTitre)}</dd><dt>Délivré le</dt><dd>${fDate(c.date)}</dd></dl><p><button class="btn btn-o" data-act="certVoir" data-id="${esc(c.id)}">Voir le certificat</button></p>` : `<div class="alert bad">${IC.alert}<div>Aucun certificat ne porte le numéro « ${esc(q)} ».</div></div>` });
};


// ------------------------------------------------------------
// 10. DONNÉES DE DÉMONSTRATION (fictives)
// ------------------------------------------------------------
function seedDemo() {
  const DEMO_FONC = { 'demo.formation': [{ code: 'RESP_COM', com: 'FORMATION' }], 'demo.suivi': [{ code: 'RESP_SUIVI' }], 'demo.formateur': [{ code: 'SPEC_PROG' }], 'demo.formateur2': [{ code: 'SPEC_COORD' }] };
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const d = new Date(); const sats = []; const x = new Date(d); x.setDate(x.getDate() - ((x.getDay() + 1) % 7)); // dernier samedi
  for (let i = -4; i <= 2; i++) { const y = new Date(x); y.setDate(x.getDate() + i * 7); sats.push(ymd(y)); }
  const past = sats.filter(s => s <= TODAY()).slice(-4), fut = sats.filter(s => s > TODAY());
  const dom = '@' + CONFIG.allowedDomain;
  // Comptes « CVPB Manager » (rôles au format de CVPB Manager)
  const users = [
    ['demo.president', 'Président CVPB (démo)', 'president'], ['demo.vp', 'Awa KONÉ', 'vicepresident'], ['demo.sg1', 'Serge N\'GUESSAN', 'secretaire'], ['demo.sg2', 'Mariam DIABATÉ', 'secretaire'], ['demo.sg3', 'Hervé KOUAMÉ', 'secretaire'],
    ['demo.formation', 'Fatou BAMBA', 'formation'], ['demo.suivi', 'Didier YAO', 'accompagnement'], ['demo.formateur', 'Koffi ASSI', 'pedagogie'], ['demo.formateur2', 'Aïcha TRAORÉ', 'pedagogie'],
    ['demo.encaissement', 'Christelle AKA', 'encaissement'], ['demo.caisse', 'Bintou OUATTARA', 'caisse'], ['demo.tuteur', 'Yves GNAMIEN', 'tuteur'], ['demo.com', 'Grâce N\'DA', 'membre']
  ].map(([e, nom, role]) => ({ id: e + dom, nom, role, actif: true, ...(DEMO_FONC[e] ? { fonctions: DEMO_FONC[e] } : {}), ...(e === 'demo.com' ? { commissions: ['COMMUNICATION'] } : {}) }));
  const formations = [
    { id: 'f1', titre: 'IA & outils numériques', domaine: DOMAINES[0], formateurEmail: 'demo.formateur' + dom, formateurNom: 'Koffi ASSI', jour: 'Samedi', heure: '09h00 – 11h00', lieu: 'Salle CVPB, Port-Bouët', statut: 'En cours' },
    { id: 'f2', titre: 'Bureautique : Word, Excel, PowerPoint', domaine: DOMAINES[1], formateurEmail: 'demo.formateur2' + dom, formateurNom: 'Aïcha TRAORÉ', jour: 'Samedi', heure: '11h30 – 13h30', lieu: 'Salle CVPB, Port-Bouët', statut: 'En cours' },
    { id: 'f4', titre: 'Développement web : HTML, CSS, JavaScript', domaine: DOMAINES[2], niveau: 'Licence 2', formateurEmail: 'demo.formateur' + dom, formateurNom: 'Koffi ASSI', jour: 'Samedi', heure: '16h30 – 18h00', lieu: 'Google Meet', statut: 'À venir' },
    { id: 'f3', titre: 'Design graphique avec Canva & Figma', domaine: DOMAINES[3], formateurEmail: 'demo.formateur' + dom, formateurNom: 'Koffi ASSI', jour: 'Samedi', heure: '14h00 – 16h00', lieu: 'Google Meet', statut: 'En cours' }
  ];
  // Liste « etudiants » de CVPB Manager (fictive)
  const noms = ['Kouassi Jean-Marc', 'Diallo Aminata', 'N\'Dri Paul Ézéchiel', 'Coulibaly Salimata', 'Gbagbo Ange', 'Touré Moussa', 'Adjoumani Prisca', 'Soro Ibrahim', 'Konan Grâce', 'Brou Emmanuel', 'Ouédraogo Rasmata', 'Essis Laetitia', 'Yapi Christ', 'Aka Rebecca', 'Bamba Issouf'];
  const specs = ['Développement d\'Application et e-Services (IAN-DAS)', 'Réseaux et Sécurité Informatique (IAN-RSI)', 'Multimédia et Arts Numériques (IAN-MMX)', 'Communication Digitale (HSN-COM)'];
  const etudiants = noms.map((n, i) => ({ id: `CVPB-26-${String(i + 1).padStart(4, '0')}`, matricule: `CVPB-26-${String(i + 1).padStart(4, '0')}`, nom: n, niveau: i >= 12 ? 'Licence 2' : 'Licence 1', specialite: specs[i % 4], statut: i === 11 ? 'Inactif' : 'Actif', academie: i < 12 }));
  const slug = n => n.normalize('NFD').replace(/[̀-ͯ']/g, '').toLowerCase().split(/\s+/);
  // Rattachement à l'Académie : e-mail UVCI -> matricule CVPB (les 12 premiers ; le 12e a été passé « Inactif »)
  const apprenants = etudiants.slice(0, 12).map((e, i) => { const w = slug(e.nom); return { id: `${w[1].split('-')[0]}.${w[0]}${dom}`, matricule: e.id, formations: i % 3 === 0 ? ['f1', 'f2'] : i % 3 === 1 ? ['f2', 'f3'] : ['f1', 'f3'], statut: i === 10 ? 'Suspendu' : 'Actif', dateInscription: past[0] }; });
  const seances = [], presences = [], exercices = [], notes = [], liens = [];
  const themes = { f1: ['Prise en main de ChatGPT & Claude', 'Rédiger de bons prompts', 'IA pour la recherche documentaire', 'IA & présentations', 'Projet : assistant d\'étude', 'Bilan & évaluation'], f2: ['Mise en forme Word', 'Tableaux Excel & formules', 'Graphiques Excel', 'PowerPoint efficace', 'Mini-projet bureautique', 'Évaluation'], f3: ['Bases du design', 'Canva : affiches', 'Typographie & couleurs', 'Figma : premiers écrans', 'Projet visuel', 'Présentation des projets'] };
  formations.filter(f => f.statut === 'En cours').forEach(f => {
    [...past, ...fut].forEach((dt, k) => {
      const sid = `${f.id}_s${k}`, tenue = dt < TODAY();
      const enLigne = k % 2 === 1; seances.push({ id: sid, formationId: f.id, date: dt, heure: f.heure, theme: themes[f.id][k] || 'Séance', statut: tenue ? 'Tenue' : 'Programmée', mode: enLigne ? 'meet' : 'presentiel', lieu: enLigne ? '' : 'Salle de démonstration, Port-Bouët' }); if (enLigne) liens.push({ id: sid, formationId: f.id, lien: 'https://meet.google.com/demo-seance' });
      if (tenue && k < past.length - (f.id === 'f2' ? 1 : 0)) apprenants.filter(a => a.formations.includes(f.id)).forEach((a, j) => { const r = rnd(), lazy = j % 5 === 3; presences.push({ id: `${sid}_${j}`, seanceId: sid, formationId: f.id, email: a.id, date: dt, statut: lazy ? (r < .45 ? 'P' : r < .55 ? 'R' : 'A') : (r < .78 ? 'P' : r < .88 ? 'R' : r < .95 ? 'A' : 'J') }); });
      else if (tenue) seances[seances.length - 1].statut = 'Programmée';
    });
    [['Exercice pratique n°1', past[1]], ['Devoir maison n°1', past[2] || past[1]]].forEach(([t, dt], k) => {
      const eid = `${f.id}_e${k}`; exercices.push({ id: eid, formationId: f.id, titre: t, type: k ? 'Devoir' : 'Exercice pratique', date: dt, bareme: 20, coef: k ? 2 : 1 });
      apprenants.filter(a => a.formations.includes(f.id)).forEach((a, j) => { if (k === 1 && j % 4 === 2) return; notes.push({ id: `${eid}_${j}`, exerciceId: eid, formationId: f.id, email: a.id, note: Math.round((7 + rnd() * 12) * 4) / 4, commentaire: '', date: dt }); });
    });
  });
  // Registre « encaissements » de CVPB Manager (fictif, même format)
  const encaissements = []; let n = 0;
  const enc = (e, nature, montant, date, mode, mois) => { n++; encaissements.push({ id: 'ENC-' + String(n).padStart(4, '0'), num: 'ENC-' + String(n).padStart(4, '0'), matricule: e.id, nom: e.nom, niveau: e.niveau, nature, montant, date, mode, mois, encaissePar: 'Christelle', statut: 'Valide' }); };
  etudiants.forEach((e, i) => {
    if (i === 7) return; // aucun paiement
    if (i % 5 === 4) enc(e, 'Vente de T-shirt (hors inscription)', 5000, past[0], 'Wave', 'M1');
    else enc(e, 'Inscription (T-shirt inclus)', 7000, past[0], i % 2 ? 'Wave' : 'Espèces', 'M1');
    if (i % 3 !== 2) enc(e, 'Cotisation mensuelle', 3000, past[2] || past[1], i % 2 ? 'Orange Money' : 'Espèces', 'M1');
  });
  const s1 = apprenants[4], s2 = apprenants[10];
  const sanctions = [{ id: 'sa1', email: s1.id, type: 'Avertissement', motif: 'Trois absences non justifiées consécutives.', date: past[past.length - 1], statut: 'Active', par: 'demo.suivi' + dom }, { id: 'sa2', email: s2.id, type: 'Suspension temporaire', motif: 'Comportement irrespectueux envers un formateur.', mesure: 'Suspension de 2 séances, entretien avec le Responsable Suivi.', date: past[1], statut: 'Active', par: 'demo.suivi' + dom }];
  const activites = [{ id: 'a1', titre: 'Réunion générale des apprenants', type: 'Réunion', date: fut[0], heure: '16h30', lieu: 'Salle CVPB', description: 'Bilan du mois et présentation du planning.' }, { id: 'a2', titre: 'Atelier CV & LinkedIn', type: 'Atelier', date: fut[1] || fut[0], heure: '10h00', lieu: 'Google Meet' }, { id: 'a3', titre: 'Journée d\'intégration des nouveaux bacheliers', type: 'Événement', date: past[0], heure: '09h00', lieu: 'Port-Bouët' }];
  const now = new Date(), iso = h => new Date(now - h * 3600e3).toISOString(), me = apprenants[1].id;
  const notifications = [
    { id: 'n2', dest: me, cat: 'note', titre: 'Nouvelle note disponible', message: 'Design graphique avec Canva & Figma — « Exercice pratique n°1 ».', date: iso(30), lu: false },
    { id: 'n3', dest: 'all', cat: 'activite', titre: 'Nouvelle activité : Atelier CV & LinkedIn', message: 'Inscrivez-vous auprès de votre délégué.', date: iso(20) },
    { id: 'n4', dest: me, cat: 'assiduite', titre: 'Retard enregistré', message: 'Bureautique — séance de samedi dernier.', date: iso(10), lu: false },
    { id: 'n5', dest: s1.id, cat: 'sanction', titre: 'Sanction : Avertissement', message: 'Motif : Trois absences non justifiées consécutives.', date: iso(5), lu: false }
  ];
  // Démo CVPB Manager : une formation du catalogue et deux séances pointées (format réel : presences { matricule: code })
  const mgr_formations = [{ id: 'L1-01', code: 'L1-01', intitule: 'Initiation aux outils Office', niveau: 'Licence 1', formateurs: ['demo.formateur2' + dom], statut: 'En cours' }];
  const pres = (cs) => Object.fromEntries(etudiants.slice(0, 8).map((e, i) => [e.id, cs[i]]));
  const mgr_seances = [
    { id: 'MS1', date: past[1], formation: 'L1-01', presences: pres(['P', 'P', 'R', 'P', 'A', 'P', 'P', 'J']), validation: { statut: 'Validée' } },
    { id: 'MS2', date: past[past.length - 1], formation: 'L1-01', presences: pres(['P', 'A', 'P', 'P', 'A', 'R', 'P', 'P']), validation: { statut: 'Soumise' } }
  ];
  const mgr_notes = etudiants.slice(0, 3).map((e, i) => ({ id: 'L1-01_' + e.id, matricule: e.id, formation: 'L1-01', intitule: 'Initiation aux outils Office', evals: [{ id: 'EVtp1', libelle: 'TP Word : mise en page', type: 'Travaux pratiques', coef: 1, date: past[1], note: [14, 11.5, 'ABS'][i] }, { id: 'EVsp1', libelle: 'Séance pratique Excel', type: 'Séance pratique', coef: 2, date: past[past.length - 1], note: [16, 13, 9][i] }], moyenne: [15.33, 12.5, 6][i], publieLe: iso(3), publiePar: 'Responsable Formation' }));
  const mgr_programme = [
    { id: 'PG1', type: 'academie', formation: 'L1-01', titre: 'Excel : tableaux et formules', date: fut[0], hDebut: '09:00', hFin: '11:00', mode: 'Présentiel', lieu: 'Salle CVPB, Port-Bouët', statut: 'Programmée', historique: [{}], creeLe: new Date(Date.now() - 2 * 3600e3).toISOString() },
    { id: 'PG2', type: 'tutorat', formation: '', titre: 'Tutorat (ne concerne pas l\'Académie)', date: fut[0], statut: 'Programmée' }
  ];
  mgr_programme.push({ id: 'PG3', type: 'communaute', titre: 'Journée de salubrité à Port-Bouët', date: fut[1] || fut[0], hDebut: '08:00', hFin: '12:00', mode: 'Présentiel', lieu: 'Mairie de Port-Bouët', statut: 'Programmée', historique: [{}] },
    { id: 'PG4', type: 'academie', formation: 'L1-01', titre: 'Word : mise en page avancée', date: fut[1] || fut[0], hDebut: '09:00', hFin: '11:00', mode: 'Présentiel', lieu: 'Salle CVPB', statut: 'Programmée', historique: [{}] });
  mgr_programme.push({ id: 'PG5', type: 'tutorat', titre: 'Explication : algorithmique', specialites: ['IAN-RSI : Informatique et Sciences du Numérique – Réseaux et Sécurité Informatique', 'IAN-DAS : Informatique et Sciences du Numérique – Développement d\'Applications et e-Services'], specialite: 'IAN-RSI : Informatique et Sciences du Numérique – Réseaux et Sécurité Informatique', niveau: 'Licence 1', date: fut[0], hDebut: '15:00', hFin: '17:00', mode: 'En ligne', lieu: '', lien: 'https://meet.google.com/abc-defg-hij', intervenantsNoms: ['Yves GNAMIEN'], statut: 'Programmée', historique: [{}] });
  const mgr_pt_tut = [{ id: 'PT1', programme: 'PT1', date: past[2] || past[1], titre: 'Tutorat RSI + DAS', specialites: [], niveau: 'Licence 1', presences: { [etudiants[1].id]: 'P', [etudiants[0].id]: 'A' } }];
  const mgr_pt_com = [{ id: 'PC1', programme: 'PC1', type: 'communaute', date: past[0], titre: 'Journée d\'intégration', presences: Object.fromEntries(etudiants.slice(0, 6).map((e, i) => [e.id, i === 3 ? 'A' : 'P'])) }];
  const validations = [{ id: 'PG5', statut: 'Validée', type: 'tutorat', date: fut[0], hDebut: '15:00', par: 'demo.president' + dom, parNom: 'Président CVPB (démo)', le: iso(1) }, { id: 'PG1', statut: 'Validée', type: 'academie', date: fut[0], hDebut: '09:00', par: 'demo.formation' + dom, parNom: 'Fatou BAMBA', le: iso(3) }, { id: 'PG3', statut: 'Validée', type: 'communaute', date: fut[1] || fut[0], hDebut: '08:00', par: 'demo.president' + dom, parNom: 'Président CVPB (démo)', le: iso(2) }];
  const infos = [
    { id: 'i1', titre: 'Inscriptions ouvertes : formation Développement web (L2)', categorie: 'Annonce', cible: 'Licence 2', contenu: 'Les étudiants de Licence 2 peuvent s\'inscrire à la formation Développement web (HTML, CSS, JavaScript). Démarrage samedi prochain.', date: iso(26), auteur: 'demo.com' + dom, auteurNom: 'Grâce N\'DA', epingle: false },
    { id: 'i2', titre: 'Rappel : port du T-shirt CVPB obligatoire samedi', categorie: 'Rappel', cible: 'Tous', contenu: 'Pour la photo de groupe de la CVPB Académie, merci de venir avec votre T-shirt CVPB samedi.', date: iso(6), auteur: 'demo.com' + dom, auteurNom: 'Grâce N\'DA', epingle: true },
    { id: 'i3', titre: 'Opportunité : stage en marketing digital', categorie: 'Opportunité (stage, emploi, bourse)', cible: 'Tous', contenu: 'Une agence d\'Abidjan recherche 2 stagiaires (3 mois). Envoyez votre CV avant vendredi.', lien: 'https://forms.gle/exemple', date: iso(30), auteur: 'demo.com' + dom, auteurNom: 'Grâce N\'DA', epingle: false }
  ];
  const quiz = [{ id: 'qz1', formationId: 'f2', titre: 'Quiz n°1 — Bases d\'Excel', consignes: 'Répondez sans votre support de cours. Bonne chance !', duree: 15, limite: fut[0], coef: 1, publie: true, cloture: false, publieLe: iso(8), creeLe: iso(9), creePar: 'demo.formateur2' + dom, questions: [
    { type: 'qcm', enonce: 'Quelle formule calcule la somme des cellules A1 à A5 ?', options: ['=SOMME(A1:A5)', '=TOTAL(A1;A5)', '=ADD(A1-A5)', '=A1+A5'], points: 2 },
    { type: 'vf', enonce: 'Une référence absolue s\'écrit avec le symbole $ (ex. $A$1).', options: ['Vrai', 'Faux'], points: 1 },
    { type: 'multi', enonce: 'Quels éléments sont des types de graphiques Excel ?', options: ['Histogramme', 'Secteurs', 'Diapositive', 'Courbes'], points: 2 },
    { type: 'trou', enonce: 'Pour figer la première ligne, on utilise la commande [[1]] les volets ; la fonction [[2]] renvoie la moyenne.', nbTrous: 2, points: 2 },
    { type: 'courte', enonce: 'Expliquez en deux phrases à quoi sert un tableau croisé dynamique.', points: 3 }] },
    { id: 'qz2', formationId: 'f3', titre: 'Devoir : affiche de la CVPB Académie', consignes: 'Réalisez une affiche sur Canva et déposez le lien de partage.', duree: '', limite: fut[1] || fut[0], coef: 2, publie: true, cloture: false, publieLe: iso(4), creeLe: iso(5), creePar: 'demo.formateur' + dom, questions: [{ type: 'lien', enonce: 'Lien de votre affiche (Canva, Drive…)', points: 20 }] }];
  const quiz_cles = [{ id: 'qz1', formationId: 'f2', cles: [0, 0, [0, 1, 3], [['figer'], ['MOYENNE', 'moyenne()']], 'Résumer et analyser de grandes données ; regrouper, filtrer, calculer des totaux.'], corrigePublie: false }, { id: 'qz2', formationId: 'f3', cles: [''], corrigePublie: false }];
  const reponses = apprenants.filter(a => a.formations.includes('f2')).slice(2, 6).map((a, i) => ({ id: repId('qz1', a.id), quizId: 'qz1', formationId: 'f2', email: a.id, reponses: [i % 3 ? 0 : 1, 0, i % 2 ? [0, 1, 3] : [0, 1], ['figer', i % 2 ? 'MOYENNE' : 'somme'], 'Il sert à résumer un grand tableau de données.'], soumisLe: iso(20 - i), ...(i < 2 ? { manuel: { 4: 2 + i } } : {}) }));
  // Démo : réponses de compréhension (sauf l'apprenant démo, pour qu'il puisse essayer) et une demande d'aide
  const comprehension = presences.filter((p, i) => (p.statut === 'P' || p.statut === 'R') && p.email !== me && i % 3 !== 0).map((p, i) => ({ id: compId(p.seanceId, p.email), seanceId: p.seanceId, formationId: p.formationId, email: p.email, date: p.date, note: [8, 6, 9, 4, 7, 10, 3, 7][i % 8], le: iso(30) }));
  const aides = [{ id: 'aid1', email: apprenants[2].id, matricule: apprenants[2].matricule, nom: 'Étudiant démo', niveau: 'Licence 1', specCode: 'IAN-DAS', type: 'formation', formationId: 'f2', formationTitre: 'Bureautique : Word, Excel, PowerPoint', destinataires: [], sujet: 'Je ne comprends pas RECHERCHEV', message: 'Je ne sais pas quelle plage sélectionner ni à quoi sert le dernier argument (FAUX).', statut: 'Nouvelle', reponses: [], creeLe: iso(5) }];
  // v26 · Cours en ligne (fictifs) + une réduction « cas social » sur la fiche de la 2e étudiante
  Object.assign(etudiants[1], { redType: 'pct', redValeur: 50, redCible: 'mensualites', redMotif: 'Situation sociale étudiée', redLe: past[0] });
  // v33 · Démo billetterie : un billet partiellement payé pour l'étudiant démo, un billet gratuit pour une autre personne (non visible)
  const billetterie = [{ id: 'beach-party-3', nom: 'Beach Party 3', prixEtudiant: 5000, dateLimiteGratuite: '2027-01-15', date: '', lieu: '' }];
  const billets = [
    { id: 'bl1', num: 'BP3-0001', evt: 'beach-party-3', type: 'etudiant', matricule: apprenants[1].matricule, nom: 'Aminata (démo)', montantDu: 5000, paye: 2000, gratuit: false, annule: false },
    { id: 'bl2', num: 'BP3-0002', evt: 'beach-party-3', type: 'etudiant', matricule: apprenants[3].matricule, nom: 'Autre étudiant', montantDu: 0, paye: 0, gratuit: true, motifTarif: 'À jour avant le 15 janvier', annule: false }
  ];
  return { billets, billetterie, liens, certificats: [], comprehension, aides, mgr_notes, mgr_pt_tut, mgr_pt_com, quiz, quiz_cles, reponses, infos, validations, mgr_formations, mgr_seances, mgr_programme, settings: [{ id: 'general', ...DEFAULT_SETTINGS }], users, formations, etudiants, apprenants, seances, presences, exercices, notes, encaissements, sanctions, activites, notifications, annonces: [{ id: 'an1', titre: 'Nouvelle activité : Atelier CV & LinkedIn', message: 'Inscrivez-vous auprès de votre délégué.', cible: 'Tous les apprenants', nb: 11, date: iso(20), par: 'demo.sg1' + dom }] };
}
