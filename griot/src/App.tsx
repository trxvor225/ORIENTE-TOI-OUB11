import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronRight, 
  ChevronLeft, 
  Sparkles, 
  Target, 
  Brain, 
  Heart, 
  Briefcase,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Globe,
  Compass,
  GraduationCap,
  MapPin,
  X,
  Menu,
  Calendar,
  Home,
  HelpCircle,
  FileText,
  Clock,
} from 'lucide-react';
import { generateOrientationReport, QuestionnaireAnswers, OrientationReport } from './services/geminiService';
import { cn } from './utils';

const THINKING_STYLES = [
  { id: 'analytical', label: 'Analytique', desc: 'Je préfère décomposer les problèmes et utiliser la logique.' },
  { id: 'creative', label: 'Créatif', desc: 'Je cherche des solutions originales et j\'aime imaginer.' },
  { id: 'practical', label: 'Pratique', desc: 'Je préfère agir et voir des résultats concrets rapidement.' },
  { id: 'social', label: 'Social', desc: 'Je réfléchis mieux en échangeant avec les autres.' }
];

const ACADEMIC_SERIES = ["A1", "A2", "C", "D", "Autre"];
const ACADEMIC_LEVELS = ["Première", "Terminale", "Bachelier"];

const NATIONALITIES = ["Ivoirienne", "Sénégalaise", "Malienne", "Burkinabè", "Béninoise", "Togolaise", "Guinéenne", "Camerounaise", "Gabonaise", "Congolaise", "Autre"];

const WORK_PREFERENCES = ["Travail en équipe", "Autonomie totale", "En extérieur", "Bureau / Intérieur", "Contact client", "Technique / Manuel", "Voyages fréquents", "Horaires flexibles"];

const LIFE_GOALS = ["Aider les autres", "Gagner de l'argent", "Innover / Créer", "Stabilité d'emploi", "Devenir expert", "Entreprendre", "Équilibre vie pro/perso", "Célébrité / Influence"];

const PERSONALITY_TRAITS = ["Introverti", "Extraverti", "Prudent", "Audacieux", "Organisé", "Spontané", "Empathique", "Compétitif"];
const CAREER_VALUES = ["Liberté", "Pouvoir", "Sécurité", "Créativité", "Justice", "Connaissance", "Prestige", "Altruisme"];

const SUBJECT_NOTIONS: Record<string, string[]> = {
  "Mathématiques": [
    "Nombres Complexes (Forme Algébrique, Trigonométrique, Exponentielle)",
    "Suites Numériques (Arithmétiques, Géométriques, Convergence)",
    "Limites & Continuité des Fonctions",
    "Dérivabilité & Étude de Fonctions",
    "Fonctions Logarithmes (Népérien & Décimal)",
    "Fonctions Exponentielles",
    "Calcul Intégral (Primitives, Intégration par parties)",
    "Équations Différentielles (y' = ay + b)",
    "Probabilités Conditionnelles & Variables Aléatoires",
    "Statistiques (Séries doubles, Ajustement linéaire)",
    "Géométrie dans l'espace (Produit scalaire, Droites & Plans)",
    "Arithmétique (Série C : PGCD, PPCM, Congruences)",
    "Isométries & Similitudes (Série C)"
  ],
  "Physique-Chimie": [
    "Cinématique & Dynamique du Point (Lois de Newton)",
    "Mouvements dans un champ de pesanteur uniforme",
    "Mouvements de satellites & planètes (Lois de Kepler)",
    "Oscillateurs Mécaniques (Pendule élastique)",
    "Travail & Énergie (Énergie Cinétique, Potentielle, Mécanique)",
    "Électricité : Dipôles RC, RL, RLC",
    "Oscillations Électriques Libres & Forcées",
    "Physique Nucléaire (Radioactivité, Fission, Fusion)",
    "Optique Géométrique (Lentilles minces)",
    "Cinétique Chimique (Vitesse de réaction, Facteurs cinétiques)",
    "Équilibres Chimiques (pH, Acides & Bases)",
    "Dosages Acido-Basiques",
    "Chimie Organique (Alcools, Aldéhydes, Cétones, Acides Carboxyliques)",
    "Estérification & Hydrolyse"
  ],
  "SVT": [
    "Génétique Humaine (Hérédité, Arbres Généalogiques)",
    "Immunologie (Soi/Non-soi, Réponse Immunitaire, SIDA)",
    "Reproduction Humaine (Appareils génitaux, Gamétogenèse, Cycles)",
    "Procréation Médicalement Assistée (PMA)",
    "Tectonique des Plaques (Dérive des continents, Séismes, Volcans)",
    "Géologie de l'Afrique & de la Côte d'Ivoire",
    "Écosystèmes & Protection de l'Environnement",
    "Neurophysiologie (Réflexes, Message Nerveux)"
  ],
  "Français": [
    "Méthodologie de la Dissertation Littéraire",
    "Commentaire Composé (Axes, Procédés, Interprétation)",
    "Résumé de Texte & Discussion",
    "Analyse de l'œuvre intégrale (Thèmes, Personnages, Style)",
    "Figures de Style & Registres Littéraires",
    "Grammaire, Syntaxe & Ponctuation",
    "Courants Littéraires (Négritude, Romantisme, etc.)"
  ],
  "Philosophie": [
    "La Conscience & L'Inconscient",
    "L'État & La Justice",
    "La Liberté & Le Bonheur",
    "Le Travail & La Technique",
    "La Vérité & La Science",
    "Autrui & La Société",
    "La Religion & Le Mythe",
    "L'Art & La Culture",
    "La Philosophie en Afrique"
  ],
  "Histoire-Géographie": [
    "La Guerre Froide (Blocs, Crises, Détente)",
    "La Décolonisation de l'Afrique & de l'Asie",
    "La Côte d'Ivoire : De la colonisation à l'indépendance",
    "La Côte d'Ivoire Contemporaine (Économie, Politique)",
    "La Mondialisation (Acteurs, Flux, Débats)",
    "Les Grandes Puissances (USA, Chine, UE)",
    "Le Développement Durable & Les Défis Environnementaux",
    "L'Afrique face à la Mondialisation"
  ],
  "Anglais": [
    "Grammar & Syntax (Tenses, Passives, Conditionals)",
    "Thematic Vocabulary (Environment, Tech, Society)",
    "Oral Comprehension (Listening to reports, speeches)",
    "Written Expression (Essays, Letters, Reports)",
    "Civilization & Literature (English-speaking world)",
    "Reading Comprehension (Analyzing articles, stories)"
  ],
  "Informatique": [
    "Algorithmique & Logique de Programmation",
    "Programmation (Python, C, ou Pascal)",
    "Bases de Données (Modèle Relationnel, SQL)",
    "Réseaux (Topologies, Protocoles, Internet)",
    "Architecture des Ordinateurs (Matériel, OS)",
    "Développement Web (HTML, CSS, JS)",
    "Sécurité Informatique & Éthique"
  ],
  "Comptabilité": [
    "Le Bilan & Le Compte de Résultat",
    "Enregistrement des Opérations Courantes (Achats, Ventes)",
    "La TVA (Calcul & Déclaration)",
    "Les Amortissements & Provisions",
    "L'Analyse Financière (Ratios, SIG)",
    "La Comptabilité de Gestion (Coûts, Marges)",
    "La Paie & Les Charges Sociales"
  ],
  "Économie": [
    "Microéconomie (Comportement du consommateur/producteur)",
    "Macroéconomie (PIB, Croissance, Chômage)",
    "Le Marché & La Concurrence",
    "Commerce International & Mondialisation",
    "Politiques Économiques (Budgétaire, Monétaire)",
    "Le Système Financier & Les Banques",
    "Développement & Inégalités"
  ],
  "EPS": [
    "Anatomie & Physiologie de l'effort",
    "Règles & Stratégies des sports collectifs (Handball, Basketball, Football)",
    "Athlétisme (Courses, Sauts, Lancers)",
    "Gymnastique (Agrès, Sol)",
    "Santé & Hygiène de vie du sportif",
    "Secourisme de base"
  ]
};

const getNotionsForSubject = (subject: string, series: string, level: string) => {
  const allNotions = SUBJECT_NOTIONS[subject] || [];
  
  // Filtering based on level (Première vs Terminale)
  let filteredByLevel = allNotions;
  if (level === "Première") {
    // Simple heuristic: remove more advanced topics for Première
    if (subject === "Mathématiques") {
      filteredByLevel = allNotions.filter(n => !n.includes("Intégral") && !n.includes("Différentielles") && !n.includes("Arithmétique") && !n.includes("Similitudes"));
    }
    if (subject === "Physique-Chimie") {
      filteredByLevel = allNotions.filter(n => !n.includes("Kepler") && !n.includes("Nucléaire") && !n.includes("Estérification"));
    }
  }

  // Filtering based on series
  if (subject === "Mathématiques") {
    if (series.startsWith("A")) {
      return filteredByLevel.filter(n => 
        n.includes("Statistiques") || 
        n.includes("Probabilités") || 
        n.includes("Suites") || 
        n.includes("Fonctions")
      );
    }
    if (series === "D") {
      return filteredByLevel.filter(n => !n.includes("Série C"));
    }
    return filteredByLevel; // C gets everything
  }

  if (subject === "Physique-Chimie") {
    if (series.startsWith("A")) return []; // Usually no PC in A, or very basic
    if (series === "D") {
      return filteredByLevel.filter(n => !n.includes("Nucléaire") && !n.includes("Kepler")); // Simplified for D
    }
    return filteredByLevel;
  }

  if (subject === "Anglais" || subject === "Espagnol" || subject === "Allemand" || subject === "Langues Vivantes") {
    if (series.startsWith("A")) {
      return ["Littérature & Civilisation", "Analyse de texte littéraire", "Expression écrite avancée", "Compréhension orale approfondie", "Grammaire complexe", "Traduction & Version"];
    } else {
      return ["Grammaire de base", "Vocabulaire technique/scientifique", "Expression écrite simple", "Compréhension orale", "Anglais de spécialité"];
    }
  }

  return filteredByLevel;
};

const PLANS = [
  {
    id: 'standard',
    name: 'Test Standard',
    price: '1 000 FCFA',
    desc: 'Analyse complète de ton profil, filières et métiers détaillés (compétences, évolution, salaire).',
    features: ['Diagnostic IA complet', 'Filières recommandées', 'Métiers détaillés (Salaire, Évolution)', 'Conseils stratégiques']
  },
  {
    id: 'premium',
    name: 'Test Premium',
    price: '5 000 FCFA',
    desc: 'Analyse approfondie incluant ta personnalité, tes valeurs et tes acquis.',
    features: ['Tout le Standard', 'Analyse de personnalité', 'Valeurs de carrière', 'Maîtrise des notions', 'Détails établissements (Coûts, Concours)', 'Rapport ultra-détaillé']
  },
  {
    id: 'consultation',
    name: 'Conseiller Direct',
    price: '10 000 FCFA',
    desc: 'Accompagnement sur mesure par un expert, en ligne ou en personne.',
    features: ['Appel + Suivi WhatsApp', 'Possibilité de rencontre physique', 'Plan d\'action stratégique', 'Réponses illimitées (24h)']
  }
];

const QUIZ_TIPS = [
  "💡 Griot a besoin de te connaître pour personnaliser ton rapport. Tes informations restent confidentielles.",
  "💡 Ton niveau actuel permet à Griot de savoir si tu te prépares pour le Bac ou si tu envisages déjà tes premières années d'études supérieures. Cela change la nature des conseils que nous te donnerons.",
  "💡 Ta série (A1, C, D, etc.) est la base : elle définit les prérequis académiques pour de nombreuses filières. C'est le point de départ de ton analyse.",
  "💡 Sois honnête sur ce que tu aimes et ce qui te freine. Tes difficultés ne sont pas des faiblesses, mais des indices précieux pour éviter les parcours qui ne te correspondent pas.",
  "💡 Ces suggestions sont personnalisées selon ta série et tes matières préférées. N'hésite pas à explorer des domaines qui te semblent nouveaux ou intrigants !",
  "💡 Ton environnement de travail idéal influence ton bonheur quotidien. Préfères-tu le contact humain, la technique pure, ou la liberté du terrain ?",
  "💡 Ta façon de réfléchir (logique, créative, pratique) est ton plus grand atout. Elle détermine dans quel type de missions tu excelleras naturellement.",
  "💡 Tes objectifs de vie donnent du sens à ta carrière. Cherches-tu à avoir un impact social, à innover technologiquement ou à assurer ta sécurité financière ?"
];

const DIFFICULTIES_OPTIONS = ["Mathématiques", "Physique-Chimie", "SVT", "Français / Rédaction", "Anglais", "Philosophie", "Histoire-Géo", "Prise de parole", "Organisation"];

const SUBJECT_SUGGESTIONS: Record<string, string[]> = {
  "A1": ["Français", "Philosophie", "Histoire-Géographie", "Littérature", "Anglais", "Espagnol", "Allemand", "EPS", "Arts"],
  "A2": ["Français", "Philosophie", "Histoire-Géographie", "Arts", "Littérature", "Anglais", "Espagnol", "Allemand", "EPS"],
  "C": ["Mathématiques", "Physique-Chimie", "Français", "Philosophie", "Anglais", "SVT", "Histoire-Géographie", "EPS"],
  "D": ["SVT", "Mathématiques", "Physique-Chimie", "Français", "Philosophie", "Histoire-Géographie", "Anglais", "EPS"],
  "Autre": ["Mathématiques", "Français", "Anglais", "Histoire-Géographie", "Comptabilité", "Économie", "Informatique", "Droit", "EPS"]
};

const SUBJECT_TO_INTERESTS: Record<string, string[]> = {
  "Mathématiques": ["Mathématiques Avancées", "Informatique & Programmation", "Ingénierie & Robotique", "Finance & Actuariat", "Statistiques"],
  "Physique-Chimie": ["Physique & Mécanique", "Énergies Nouvelles", "Chimie Appliquée", "Aéronautique", "Astronomie"],
  "SVT": ["Médecine & Soins", "Biologie & SVT", "Environnement & Écologie", "Agronomie & Élevage", "Pharmacie", "Géologie"],
  "Français": ["Littérature & Écriture", "Journalisme & Médias", "Édition", "Communication"],
  "Littérature": ["Littérature & Écriture", "Critique Littéraire", "Édition", "Théâtre"],
  "Philosophie": ["Psychologie & Social", "Droit & Justice", "Enseignement", "Éthique & Politique"],
  "Histoire-Géographie": ["Histoire & Archéologie", "Patrimoine Culturel", "Droit & Justice", "Géopolitique", "Urbanisme"],
  "Langues Vivantes": ["Langues Étrangères", "Traduction", "Tourisme", "Relations Internationales"],
  "Anglais": ["Langues Étrangères", "Commerce International", "Traduction"],
  "Espagnol": ["Langues Étrangères", "Traduction", "Tourisme", "Relations Internationales"],
  "Allemand": ["Langues Étrangères", "Traduction", "Tourisme", "Relations Internationales"],
  "Arts": ["Arts Visuels", "Design Graphique", "Musique & Danse", "Cinéma"],
  "Comptabilité": ["Gestion Financière", "Audit", "Expertise Comptable"],
  "Économie": ["Économie & Gestion", "Marketing", "Commerce"],
  "Informatique": ["Développement Web", "Cybersécurité", "Intelligence Artificielle"],
  "Droit": ["Droit Civil", "Droit des Affaires", "Notariat"],
  "EPS": ["Sports & Coaching", "Kinésithérapie", "Management Sportif", "Éducation Physique", "Armée & Sécurité", "Sciences du Sport & STAPS", "Coaching & Bien-être"]
};

const INTERESTS_BY_SERIES: Record<string, string[]> = {
  "A1": ["Littérature & Écriture", "Langues Étrangères", "Arts & Spectacles", "Droit & Justice", "Psychologie & Social", "Journalisme & Médias", "Histoire & Archéologie", "Enseignement", "Défense & Sécurité"],
  "A2": ["Arts Visuels", "Musique & Danse", "Théâtre", "Langues & Civilisations", "Communication", "Design Graphique", "Patrimoine Culturel", "Édition"],
  "C": ["Mathématiques Avancées", "Physique & Mécanique", "Informatique & Programmation", "Ingénierie & Robotique", "Recherche Fondamentale", "Aéronautique", "Astronomie", "Énergies Nouvelles", "Défense & Sécurité"],
  "D": ["Médecine & Soins", "Biologie & SVT", "Environnement & Écologie", "Agronomie & Élevage", "Chimie Appliquée", "Géologie", "Nutrition & Diététique", "Pharmacie", "Sciences du Sport & Santé", "Défense & Sécurité"],
  "Autre": ["Mécanique & Électronique", "Comptabilité & Gestion", "Marketing & Commerce", "Informatique de Gestion", "Bâtiment & Travaux Publics", "Hôtellerie & Restauration", "Tourisme", "Artisanat", "Défense & Sécurité"]
};

const JOBS_DATA = [
  { 
    title: "Intelligence Artificielle", 
    icon: <Brain className="w-6 h-6" />, 
    desc: "Ingénieur ML, Data Scientist, Éthicien IA. Des métiers au cœur de la révolution numérique.",
    skills: ["Python", "Mathématiques", "Machine Learning", "Esprit critique"],
    evolution: "Expert IA, Directeur Technique (CTO), Chercheur",
    salary: "1 500 000 - 3 000 000 FCFA / mois"
  },
  { 
    title: "Énergies Renouvelables", 
    icon: <Sparkles className="w-6 h-6" />, 
    desc: "Ingénieur Solaire, Technicien Éolien. Pour ceux qui veulent agir pour la planète.",
    skills: ["Génie électrique", "Gestion de projet", "Maintenance", "Rigueur"],
    evolution: "Chef de projet énergie, Consultant RSE, Entrepreneur",
    salary: "800 000 - 2 000 000 FCFA / mois"
  },
  { 
    title: "Santé Numérique", 
    icon: <Target className="w-6 h-6" />, 
    desc: "Expert en Télémédecine, Bio-informaticien. Allier médecine et technologie pour sauver des vies.",
    skills: ["Biologie", "Informatique", "Analyse de données", "Éthique"],
    evolution: "Directeur d'hôpital numérique, Expert e-santé",
    salary: "1 000 000 - 2 500 000 FCFA / mois"
  },
  { 
    title: "Design & UX", 
    icon: <Heart className="w-6 h-6" />, 
    desc: "Product Designer, UX Researcher. Créer des expériences numériques centrées sur l'humain.",
    skills: ["Figma", "Psychologie cognitive", "Prototypage", "Empathie"],
    evolution: "Lead Designer, Head of Product, Freelance",
    salary: "600 000 - 1 800 000 FCFA / mois"
  },
  { 
    title: "Cybersécurité", 
    icon: <Target className="w-6 h-6" />, 
    desc: "Analyste SOC, Pentester. Protéger les données et les infrastructures contre les cyberattaques.",
    skills: ["Réseaux", "Cryptographie", "Sécurité Cloud", "Curiosité"],
    evolution: "Responsable Sécurité (RSSI), Expert Forensic",
    salary: "1 200 000 - 2 800 000 FCFA / mois"
  },
  { 
    title: "Agrotech", 
    icon: <Sparkles className="w-6 h-6" />, 
    desc: "Ingénieur Agronome 2.0. Transformer l'agriculture pour nourrir le monde durablement.",
    skills: ["Agronomie", "IoT / Capteurs", "Analyse de sols", "Innovation"],
    evolution: "Directeur d'exploitation moderne, Consultant Agri-Tech",
    salary: "700 000 - 1 500 000 FCFA / mois"
  }
];

const SCHOOLS_DATA = [
  { 
    title: "Universités Publiques", 
    icon: <GraduationCap className="w-6 h-6" />, 
    desc: "Des formations d'excellence accessibles à tous, couvrant tous les domaines du savoir.",
    details: "Les universités publiques offrent une large gamme de licences, masters et doctorats. Elles sont idéales pour la recherche, l'enseignement et les carrières dans l'administration publique ou le secteur privé spécialisé.",
    programs: ["Droit", "Économie", "Sciences Humaines", "Sciences Fondamentales", "Médecine"],
    advantages: ["Frais de scolarité réduits", "Diplômes reconnus par l'État", "Vie étudiante dynamique"]
  },
  { 
    title: "Écoles d'Ingénieurs", 
    icon: <Target className="w-6 h-6" />, 
    desc: "Pour les passionnés de technique, d'innovation et de résolution de problèmes complexes.",
    details: "Ces écoles forment les cadres techniques de demain. Elles mettent l'accent sur les projets pratiques, les stages en entreprise et l'innovation technologique.",
    programs: ["Génie Civil", "Informatique", "Électronique", "Génie Industriel", "Télécommunications"],
    advantages: ["Forte employabilité", "Salaires attractifs", "Réseau d'alumni puissant"]
  },
  { 
    title: "Business Schools", 
    icon: <Sparkles className="w-6 h-6" />, 
    desc: "Pour les futurs leaders, entrepreneurs et gestionnaires de projets internationaux.",
    details: "Les écoles de commerce préparent aux métiers du management, de la finance, du marketing et de l'entrepreneuriat. Elles favorisent l'ouverture internationale.",
    programs: ["Management", "Finance", "Marketing Digital", "Audit", "Entrepreneuriat"],
    advantages: ["Partenariats entreprises", "Échanges internationaux", "Accompagnement carrière"]
  },
  { 
    title: "Facultés de Médecine", 
    icon: <Heart className="w-6 h-6" />, 
    desc: "Des parcours rigoureux pour former les médecins et spécialistes de demain.",
    details: "Le parcours de santé est exigeant mais passionnant. Il combine théorie scientifique et pratique clinique dès les premières années.",
    programs: ["Médecine Générale", "Pharmacie", "Odontologie", "Maïeutique", "Infirmerie"],
    advantages: ["Métier à fort impact social", "Sécurité de l'emploi", "Évolution constante"]
  },
  { 
    title: "Instituts de Technologie", 
    icon: <Brain className="w-6 h-6" />, 
    desc: "Des formations pratiques et pointues dans les domaines techniques et industriels.",
    details: "Les IUT ou instituts similaires proposent des formations courtes (Bac+2/3) très appréciées des entreprises pour leur aspect opérationnel.",
    programs: ["Maintenance", "Réseaux", "Logistique", "Génie Thermique", "Automatisme"],
    advantages: ["Insertion rapide", "Pédagogie par projet", "Possibilité de poursuite d'études"]
  },
  { 
    title: "Écoles d'Art & Design", 
    icon: <Sparkles className="w-6 h-6" />, 
    desc: "Pour exprimer ta créativité et maîtriser les outils de la communication visuelle.",
    details: "Ces écoles forment aux métiers de la création, du design graphique, de l'architecture d'intérieur et des arts numériques.",
    programs: ["Design Graphique", "Architecture d'Intérieur", "Animation 3D", "Arts Plastiques", "Mode"],
    advantages: ["Développement créatif", "Portfolio professionnel", "Métiers passion"]
  },
  { 
    title: "Écoles Militaires & Défense", 
    icon: <Briefcase className="w-6 h-6" />, 
    desc: "Pour ceux qui souhaitent servir leur pays avec discipline, courage et sens du devoir.",
    details: "Les écoles militaires (Air, Terre, Mer, Gendarmerie) offrent des parcours de formation rigoureux alliant excellence académique et préparation physique intense.",
    programs: ["Officier de Carrière", "Pilote de Chasse", "Ingénieur Militaire", "Cybersécurité Défense", "Médecine Militaire"],
    advantages: ["Formation rémunérée", "Emploi garanti", "Sens du service public", "Évolution rapide"]
  }
];

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedReport, setSelectedReport] = useState<any | null>(null);
  const ITEMS_PER_PAGE = 10;

  const fetchReports = async () => {
    try {
      setLoading(true);
      // Seed data if empty (for testing)
      await fetch('/api/seed');
      
      const response = await fetch('/api/reports');
      if (!response.ok) throw new Error("Erreur lors de la récupération des données");
      const data = await response.json();
      setReports(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const deleteReport = async (id: number) => {
    if (!confirm("Voulez-vous vraiment supprimer cet enregistrement ?")) return;
    try {
      const response = await fetch(`/api/reports/${id}`, { method: 'DELETE' });
      if (response.ok) {
        setReports(reports.filter(r => r.id !== id));
      }
    } catch (err) {
      alert("Erreur lors de la suppression");
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === "griot2026") {
      setIsAuthenticated(true);
      fetchReports();
    } else {
      alert("Mot de passe incorrect");
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    navigate('/');
  };

  const filteredReports = reports.filter(report => {
    if (!dateFilter) return true;
    const reportDate = new Date(report.createdAt).toISOString().split('T')[0];
    return reportDate === dateFilter;
  });

  const totalPages = Math.ceil(filteredReports.length / ITEMS_PER_PAGE);
  const currentItems = filteredReports.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [dateFilter]);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#fdfcf0] flex items-center justify-center p-4 relative overflow-hidden">
        {/* School background pattern */}
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ 
          backgroundImage: 'linear-gradient(#1a2a6c 1px, transparent 1px), linear-gradient(90deg, #1a2a6c 1px, transparent 1px)',
          backgroundSize: '40px 40px'
        }} />
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-white p-8 rounded-none shadow-[8px_8px_0px_0px_rgba(26,42,108,1)] border-2 border-[#1a2a6c] relative z-10"
        >
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-[#f4d03f] border-2 border-[#1a2a6c] rounded-full flex items-center justify-center text-[#1a2a6c] shadow-[4px_4px_0px_0px_rgba(26,42,108,1)]">
              <Briefcase className="w-8 h-8" />
            </div>
          </div>
          <h1 className="text-3xl font-serif font-bold text-center text-[#1a2a6c] mb-2 underline decoration-[#f4d03f] decoration-4 underline-offset-4">Bureau du Griot</h1>
          <p className="text-slate-600 text-center mb-8 font-serif italic">"L'éducation est l'arme la plus puissante."</p>
          
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-[#1a2a6c] uppercase tracking-widest mb-2">Code d'accès secret</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-[#fdfcf0] border-2 border-[#1a2a6c] focus:outline-none focus:bg-white transition-all font-mono"
                placeholder="••••••••"
                required
              />
            </div>
            <div className="flex gap-4">
              <button 
                type="button"
                onClick={() => navigate('/')}
                className="flex-1 px-4 py-3 font-bold text-[#1a2a6c] hover:bg-slate-100 transition-all border-2 border-[#1a2a6c]"
              >
                Sortir
              </button>
              <button 
                type="submit"
                className="flex-[2] bg-[#2d5a27] text-white py-3 font-bold hover:bg-[#1e3d1a] transition-all shadow-[4px_4px_0px_0px_rgba(26,42,108,1)] border-2 border-[#1a2a6c]"
              >
                Entrer en classe
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fdfcf0] p-4 sm:p-8 relative">
      {/* Notebook lines pattern */}
      <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ 
        backgroundImage: 'linear-gradient(#1a2a6c 1px, transparent 1px)',
        backgroundSize: '100% 32px'
      }} />

      <div className="max-w-6xl mx-auto relative z-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-12 border-b-4 border-[#2d5a27] pb-6 relative">
          <div className="absolute -top-12 -left-8 w-24 h-24 opacity-10 pointer-events-none rotate-12">
            <Compass className="w-full h-full text-[#1a2a6c]" />
          </div>
          <div>
            <h1 className="text-4xl font-serif font-bold text-[#1a2a6c] flex items-center gap-3">
              <div className="p-2 bg-[#f4d03f] border-2 border-[#1a2a6c] rounded-lg shadow-[3px_3px_0px_0px_rgba(26,42,108,1)]">
                <GraduationCap className="w-8 h-8" />
              </div>
              Registre des Orientations
            </h1>
            <p className="text-slate-600 mt-2 font-serif italic">Suivi académique et professionnel des élèves Griot</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="bg-white px-6 py-3 border-2 border-[#1a2a6c] shadow-[4px_4px_0px_0px_rgba(26,42,108,1)]">
              <span className="text-sm font-bold text-[#1a2a6c]">Total Inscrits : {reports.length}</span>
            </div>
            <button 
              onClick={handleLogout}
              className="px-4 py-2 font-bold text-[#1a2a6c] hover:underline decoration-[#f4d03f] decoration-2 underline-offset-4"
            >
              Quitter
            </button>
          </div>
        </div>

        <div className="mb-8 flex flex-wrap items-center gap-6">
          <div className="relative">
            <label className="block text-[10px] font-bold text-[#1a2a6c] uppercase mb-1 ml-1">Filtrer par date</label>
            <div className="relative">
              <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#1a2a6c]" />
              <input 
                type="date" 
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="pl-11 pr-4 py-2 bg-white border-2 border-[#1a2a6c] focus:outline-none focus:ring-2 focus:ring-[#f4d03f] transition-all text-sm font-bold text-[#1a2a6c]"
              />
            </div>
          </div>
          {dateFilter && (
            <button 
              onClick={() => setDateFilter("")}
              className="mt-5 text-sm text-[#2d5a27] font-bold hover:underline flex items-center gap-1"
            >
              <X className="w-4 h-4" /> Effacer
            </button>
          )}
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="w-12 h-12 text-[#2d5a27] animate-spin" />
          </div>
        ) : error ? (
          <div className="bg-red-50 border-2 border-red-200 p-6 rounded-none text-red-700 flex items-center gap-4 shadow-[4px_4px_0px_0px_rgba(185,28,28,1)]">
            <AlertTriangle className="w-8 h-8" />
            <p className="font-bold">{error}</p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid gap-4">
              {currentItems.map((report) => (
                <motion.div 
                  key={report.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="bg-white p-6 border-2 border-[#1a2a6c] shadow-[4px_4px_0px_0px_rgba(26,42,108,1)] hover:translate-x-1 hover:-translate-y-1 transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-6 group"
                >
                  <div className="flex items-center gap-6">
                    <div className="w-14 h-14 bg-[#fdfcf0] border-2 border-[#1a2a6c] flex items-center justify-center text-[#1a2a6c] font-bold text-xl shadow-[3px_3px_0px_0px_rgba(26,42,108,1)] group-hover:bg-[#f4d03f] transition-colors shrink-0">
                      {report.firstName[0]}{report.lastName[0]}
                    </div>
                    <div>
                      <h3 className="font-bold text-xl text-[#1a2a6c] mb-1">{report.firstName} {report.lastName}</h3>
                      <div className="flex flex-wrap gap-x-6 gap-y-2">
                        <span className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
                          <div className="w-2 h-2 rounded-full bg-[#2d5a27]" />
                          {report.academicLevel} • {report.academicSeries}
                        </span>
                        <span className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#1a2a6c]" /> {report.phoneNumber || "N/A"}
                        </span>
                        <span className="text-xs font-bold text-slate-600 flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[#1a2a6c]" /> {new Date(report.createdAt).toLocaleDateString('fr-FR')}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-3 mt-3">
                        <span className="text-[10px] font-bold uppercase tracking-widest px-3 py-1 bg-[#2d5a27] text-white border border-[#1a2a6c]">
                          {report.planName || "Standard"}
                        </span>
                        {report.amountPaid && (
                          <span className="text-[10px] font-bold uppercase tracking-widest px-3 py-1 bg-[#f4d03f] text-[#1a2a6c] border border-[#1a2a6c]">
                            {report.amountPaid}
                          </span>
                        )}
                        {report.transactionId && (
                          <span className="text-[10px] font-mono font-bold text-slate-500 bg-slate-100 px-2 py-1 border border-slate-200">
                            REF: {report.transactionId}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button 
                      onClick={() => setSelectedReport(report)}
                      className="px-6 py-3 bg-[#f4d03f] text-[#1a2a6c] font-bold border-2 border-[#1a2a6c] shadow-[3px_3px_0px_0px_rgba(26,42,108,1)] hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all"
                    >
                      Consulter la fiche
                    </button>
                    <button 
                      onClick={() => deleteReport(report.id)}
                      className="p-3 text-red-500 hover:bg-red-50 border-2 border-transparent hover:border-red-200 transition-all rounded-lg"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-12 flex items-center justify-center gap-4">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="p-3 border-2 border-[#1a2a6c] bg-white text-[#1a2a6c] disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#fdfcf0] transition-all shadow-[3px_3px_0px_0px_rgba(26,42,108,1)]"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                
                <div className="flex items-center gap-2">
                  {[...Array(totalPages)].map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentPage(i + 1)}
                      className={cn(
                        "w-10 h-10 font-bold border-2 border-[#1a2a6c] transition-all shadow-[2px_2px_0px_0px_rgba(26,42,108,1)]",
                        currentPage === i + 1 
                          ? "bg-[#1a2a6c] text-white" 
                          : "bg-white text-[#1a2a6c] hover:bg-[#f4d03f]"
                      )}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="p-3 border-2 border-[#1a2a6c] bg-white text-[#1a2a6c] disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#fdfcf0] transition-all shadow-[3px_3px_0px_0px_rgba(26,42,108,1)]"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </div>
            )}

            {filteredReports.length === 0 && (
              <div className="text-center py-24 bg-white border-4 border-dashed border-slate-200">
                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <X className="w-10 h-10 text-slate-300" />
                </div>
                <p className="text-slate-400 font-serif italic text-lg">Aucune archive trouvée pour cette période.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Report Details Modal */}
      <AnimatePresence>
        {selectedReport && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center px-4 py-8">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedReport(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white w-full max-w-4xl max-h-full rounded-[2rem] shadow-2xl overflow-hidden border-4 border-[#1a2a6c] flex flex-col"
            >
              <div className="p-6 bg-[#f4d03f] border-b-4 border-[#1a2a6c] flex items-center justify-between">
                <div className="flex items-center gap-3">
                   <div className="p-2 bg-white border-2 border-[#1a2a6c] rounded-lg">
                      <FileText className="w-6 h-6 text-[#1a2a6c]" />
                   </div>
                   <h2 className="text-2xl font-serif font-bold text-[#1a2a6c]">Détails de l'Inscription</h2>
                </div>
                <button 
                  onClick={() => setSelectedReport(null)}
                  className="p-2 bg-white border-2 border-[#1a2a6c] rounded-lg text-[#1a2a6c] hover:bg-red-500 hover:text-white transition-all shadow-[2px_2px_0px_0px_rgba(26,42,108,1)] active:shadow-none translate-x-0 active:translate-x-[2px] active:translate-y-[2px]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="flex-grow overflow-y-auto p-8 sm:p-12 space-y-12">
                {/* Header Info */}
                <div className="grid sm:grid-cols-2 gap-8 bg-[#fdfcf0] p-8 border-2 border-[#1a2a6c] rounded-[2rem] shadow-[6px_6px_0px_0px_rgba(26,42,108,1)]">
                  <div className="space-y-4">
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Élève</p>
                      <h3 className="text-2xl font-bold text-[#1a2a6c]">{selectedReport.firstName} {selectedReport.lastName}</h3>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Scolarité</p>
                      <p className="font-semibold text-slate-700">{selectedReport.academicLevel} • {selectedReport.academicSeries}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Contact</p>
                      <p className="font-mono font-bold text-[#1a2a6c]">{selectedReport.phoneNumber}</p>
                    </div>
                  </div>
                  <div className="space-y-4 pt-8 sm:pt-0 sm:border-l-2 sm:border-[#1a2a6c]/10 sm:pl-8">
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Offre</p>
                      <span className="inline-block px-3 py-1 bg-[#2d5a27] text-white font-bold text-xs uppercase border border-[#1a2a6c]">
                        {selectedReport.planName}
                      </span>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Paiement</p>
                      <p className="font-bold text-[#2d5a27] text-lg">{selectedReport.amountPaid || "N/A"}</p>
                      <p className="text-[10px] font-mono text-slate-400">REF: {selectedReport.transactionId || "AUCUNE"}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Date</p>
                      <p className="text-sm font-medium text-slate-600">{new Date(selectedReport.createdAt).toLocaleString('fr-FR')}</p>
                    </div>
                  </div>
                </div>

                {/* Analysis Content or Lead Content */}
                <div className="space-y-8">
                   <h3 className="text-xl font-serif font-bold text-[#1a2a6c] border-b-2 border-[#f4d03f] pb-2 inline-block">Analyse & Réponses</h3>
                   
                   {selectedReport.reportData?.summary && (
                     <div className="bg-white p-6 border-2 border-[#1a2a6c] rounded-2xl">
                        <p className="text-sm font-bold text-[#1a2a6c] uppercase mb-4">Résumé de l'orientation :</p>
                        <p className="text-slate-600 leading-relaxed italic">"{selectedReport.reportData.summary}"</p>
                     </div>
                   )}

                   {/* Quiz Answers Display */}
                   {selectedReport.reportData?.answers && (
                     <div className="grid sm:grid-cols-2 gap-4">
                        {Object.entries(selectedReport.reportData.answers).map(([key, value]: [string, any]) => {
                          if (['firstName', 'lastName', 'phoneNumber', 'academicLevel', 'academicSeries', 'isPremium'].includes(key)) return null;
                          return (
                            <div key={key} className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">{key.replace(/([A-Z])/g, ' $1')}</p>
                              <p className="text-sm font-medium text-slate-700">
                                {Array.isArray(value) ? value.join(', ') : (typeof value === 'string' ? value : JSON.stringify(value))}
                              </p>
                            </div>
                          );
                        })}
                     </div>
                   )}
                </div>
              </div>

              <div className="p-6 bg-slate-50 border-t-2 border-[#1a2a6c] flex justify-end gap-4">
                 <button 
                  onClick={() => setSelectedReport(null)}
                  className="px-6 py-3 font-bold text-slate-500 hover:text-[#1a2a6c]"
                 >
                   Fermer
                 </button>
                 <button 
                  onClick={() => {
                    const text = `Profil de ${selectedReport.firstName} ${selectedReport.lastName}\nPlan: ${selectedReport.planName}\nREF: ${selectedReport.transactionId}`;
                    navigator.clipboard.writeText(text);
                    alert("Copié !");
                  }}
                  className="px-6 py-3 bg-[#2d5a27] text-white font-bold border-2 border-[#1a2a6c] shadow-[4px_4px_0px_0px_rgba(26,42,108,1)] hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all"
                 >
                   Copier le résumé
                 </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();
  
  const [step, setStep] = useState<'landing' | 'plans' | 'payment' | 'quiz' | 'loading' | 'results' | 'jobs' | 'schools' | 'consultation'>(() => {
    const path = location.pathname;
    if (path === '/jobs') return 'jobs';
    if (path === '/schools') return 'schools';
    return 'landing';
  });

  const [quizStep, setQuizStep] = useState(0);
  const [selectedPlan, setSelectedPlan] = useState<typeof PLANS[0] | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'wave' | null>('wave');
  const [hasClickedPaymentLink, setHasClickedPaymentLink] = useState(false);
  const [adminClicks, setAdminClicks] = useState(0);
  const [transactionId, setTransactionId] = useState('');
  const [selectedSchool, setSelectedSchool] = useState<typeof SCHOOLS_DATA[0] | null>(null);
  const [selectedJob, setSelectedJob] = useState<typeof JOBS_DATA[0] | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [customSeries, setCustomSeries] = useState('');
  const [customNationality, setCustomNationality] = useState('');
  const [answers, setAnswers] = useState<QuestionnaireAnswers & { personality?: string[], values?: string[], masteredNotions?: string[] }>({
    firstName: '',
    lastName: '',
    phoneNumber: '',
    academicLevel: '',
    academicSeries: '',
    favoriteSubjects: '',
    difficulties: '',
    nationality: '',
    interests: [],
    preferences: '',
    thinkingStyle: '',
    lifeGoals: '',
    personality: [],
    values: [],
    masteredNotions: []
  });
  const [report, setReport] = useState<OrientationReport | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const path = location.pathname;
    if (path === '/jobs') setStep('jobs');
    else if (path === '/schools') setStep('schools');
    else if (path === '/') setStep('landing');
  }, [location.pathname]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [step, quizStep]);

  // Secret "Ghost" access sequence
  useEffect(() => {
    let keys: string[] = [];
    const secret = 'griot';
    let timer: NodeJS.Timeout;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      
      keys.push(e.key.toLowerCase());
      keys = keys.slice(-secret.length);
      
      clearTimeout(timer);
      timer = setTimeout(() => { keys = []; }, 2000);

      if (keys.join('') === secret) {
        keys = [];
        navigate('/griot-private-access-2026');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      clearTimeout(timer);
    };
  }, [navigate]);

  const handleSetStep = (newStep: typeof step) => {
    setStep(newStep);
    if (newStep === 'landing') navigate('/');
    else if (newStep === 'jobs') navigate('/jobs');
    else if (newStep === 'schools') navigate('/schools');
  };

  const handleLogoClick = () => {
    const nextClicks = adminClicks + 1;
    if (nextClicks >= 7) {
      setAdminClicks(0);
      navigate('/griot-private-access-2026');
    } else {
      setAdminClicks(nextClicks);
      // Reset clicks after 3 seconds of inactivity
      setTimeout(() => setAdminClicks(0), 3000);
    }
  };

  const handleStart = () => {
    setStep('plans');
  };

  const selectPlan = (plan: typeof PLANS[0]) => {
    setSelectedPlan(plan);
    resetQuiz();
    setStep('quiz');
  };

  const confirmPayment = async () => {
    if (!transactionId || transactionId.length < 5) {
      showToast("Veuillez entrer une référence de transaction valide (ex: reçu Wave).", 'error');
      return;
    }

    if (selectedPlan?.id === 'consultation') {
      await saveLeadOnly();
      setStep('consultation');
    } else {
      processReport();
    }
  };

  const saveLeadOnly = async () => {
    try {
      const finalAnswers = {
        ...answers,
        academicSeries: answers.academicSeries === 'Autre' ? customSeries : answers.academicSeries,
        nationality: answers.nationality === 'Autre' ? customNationality : answers.nationality,
      };

      await fetch('/api/reports', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          firstName: finalAnswers.firstName,
          lastName: finalAnswers.lastName,
          phoneNumber: finalAnswers.phoneNumber,
          academicLevel: finalAnswers.academicLevel,
          academicSeries: finalAnswers.academicSeries,
          planId: selectedPlan?.id,
          planName: selectedPlan?.name,
          amountPaid: selectedPlan?.price,
          transactionId: transactionId || 'OFFERT',
          reportData: { summary: "Consultation Directe Demandée", answers: finalAnswers }
        }),
      });
      showToast("Inscription enregistrée ! Un conseiller vous contactera.", 'success');
    } catch (saveErr) {
      console.error("Erreur sauvegarde lead:", saveErr);
    }
  };

  const resetQuiz = () => {
    setQuizStep(0);
    setPaymentMethod('wave');
    setHasClickedPaymentLink(false);
    setTransactionId('');
    setCustomSeries('');
    setCustomNationality('');
    setAnswers({
      firstName: '',
      lastName: '',
      phoneNumber: '',
      academicLevel: '',
      academicSeries: '',
      favoriteSubjects: '',
      difficulties: '',
      nationality: '',
      interests: [],
      preferences: '',
      thinkingStyle: '',
      lifeGoals: '',
      personality: [],
      values: [],
      masteredNotions: []
    });
    setReport(null);
    setError(null);
  };

  const maxQuizSteps = (selectedPlan?.id === 'premium' || selectedPlan?.id === 'consultation') ? 10 : 7;

  const nextQuizStep = () => {
    if (quizStep < maxQuizSteps) setQuizStep(quizStep + 1);
    else handleSubmit();
  };

  const prevQuizStep = () => {
    if (quizStep > 0) setQuizStep(quizStep - 1);
  };

  const handleSubmit = async () => {
    if (selectedPlan?.id === 'consultation') {
      await saveLeadOnly();
      setStep('consultation');
    } else {
      processReport();
    }
  };

  const showToast = (message: string, type: 'error' | 'success' = 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 5000);
  };

  const processReport = async () => {
    setStep('loading');
    setError(null);
    try {
      const finalAnswers = {
        ...answers,
        academicSeries: answers.academicSeries === 'Autre' ? customSeries : answers.academicSeries,
        nationality: answers.nationality === 'Autre' ? customNationality : answers.nationality,
        isPremium: selectedPlan?.id === 'premium' || selectedPlan?.id === 'consultation'
      };
      
      const result = await generateOrientationReport(finalAnswers);
      
      if (!result) {
        throw new Error("L'IA n'a pas pu générer de rapport.");
      }
      
      // Save to local backend
      try {
        const response = await fetch('/api/reports', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            firstName: finalAnswers.firstName,
            lastName: finalAnswers.lastName,
            phoneNumber: finalAnswers.phoneNumber,
            academicLevel: finalAnswers.academicLevel,
            academicSeries: finalAnswers.academicSeries,
            planId: selectedPlan?.id,
            planName: selectedPlan?.name,
            amountPaid: selectedPlan?.price,
            transactionId: transactionId || 'OFFERT',
            reportData: result
          }),
        });
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || "Erreur lors de la sauvegarde.");
        }
      } catch (saveErr) {
        console.warn("Sauvegarde locale échouée, mais le rapport est prêt:", saveErr);
        showToast("Note: Le rapport n'a pas pu être sauvegardé sur le serveur, mais vous pouvez le consulter ici.", 'error');
      }

      setReport(result);
      setStep('results');
    } catch (err: any) {
      const errorMessage = err.message || "Une erreur est survenue lors de l'analyse. Veuillez réessayer.";
      setError(errorMessage);
      showToast(errorMessage, 'error');
      setStep('quiz');
    }
  };

  const toggleSelection = (field: 'interests' | 'personality' | 'values' | 'masteredNotions', value: string) => {
    setAnswers(prev => ({
      ...prev,
      [field]: (prev[field] as string[]).includes(value)
        ? (prev[field] as string[]).filter(v => v !== value)
        : [...(prev[field] as string[]), value]
    }));
  };

  return (
    <div className="min-h-screen bg-[#fdfcf0] font-sans selection:bg-brand-200 relative overflow-x-hidden">
      {/* Global School Background Pattern */}
      <div className="fixed inset-0 opacity-[0.02] pointer-events-none z-0" style={{ 
        backgroundImage: 'linear-gradient(#1a2a6c 1px, transparent 1px), linear-gradient(90deg, #1a2a6c 1px, transparent 1px)',
        backgroundSize: '50px 50px'
      }} />
      
      <div className="relative z-10">
        {/* Navigation */}
        <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b-2 border-[#1a2a6c]/10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <button 
            onClick={() => {
              resetQuiz();
              handleSetStep('landing');
              setIsMobileMenuOpen(false);
            }}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center text-white font-bold">G</div>
            <span className="text-xl font-bold tracking-tight text-slate-900">Griot</span>
          </button>
          
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <button 
              onClick={() => handleSetStep('landing')}
              className={cn("hover:text-brand-600 transition-colors", step === 'landing' && "text-brand-600")}
            >
              Comment ça marche
            </button>
            <button 
              onClick={() => handleSetStep('jobs')}
              className={cn("hover:text-brand-600 transition-colors", step === 'jobs' && "text-brand-600")}
            >
              Métiers
            </button>
            <button 
              onClick={() => handleSetStep('schools')}
              className={cn("hover:text-brand-600 transition-colors", step === 'schools' && "text-brand-600")}
            >
              Écoles
            </button>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-white border-b border-slate-200 overflow-hidden"
            >
              <div className="px-4 py-6 space-y-4 flex flex-col">
                <button 
                  onClick={() => {
                    handleSetStep('landing');
                    setIsMobileMenuOpen(false);
                  }}
                  className={cn("text-left font-medium py-2", step === 'landing' ? "text-brand-600" : "text-slate-600")}
                >
                  Comment ça marche
                </button>
                <button 
                  onClick={() => {
                    handleSetStep('jobs');
                    setIsMobileMenuOpen(false);
                  }}
                  className={cn("text-left font-medium py-2", step === 'jobs' ? "text-brand-600" : "text-slate-600")}
                >
                  Métiers
                </button>
                <button 
                  onClick={() => {
                    handleSetStep('schools');
                    setIsMobileMenuOpen(false);
                  }}
                  className={cn("text-left font-medium py-2", step === 'schools' ? "text-brand-600" : "text-slate-600")}
                >
                  Écoles
                </button>
                <button 
                  onClick={() => {
                    handleStart();
                    setIsMobileMenuOpen(false);
                  }}
                  className="bg-brand-600 text-white px-6 py-3 rounded-xl font-bold text-center"
                >
                  Passer le test
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <main className="pt-16 pb-20 md:pb-0">
        <AnimatePresence mode="wait">
          {step === 'landing' && (
            <motion.div 
              key="landing"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-7xl mx-auto px-4 py-20 lg:py-32"
            >
              <div className="grid lg:grid-cols-2 gap-12 items-center">
                <div className="space-y-8">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 text-brand-700 text-xs font-bold uppercase tracking-wider">
                    <Sparkles className="w-3 h-3" />
                    L'orientation réinventée par l'IA
                  </div>
                  <h1 className="text-4xl sm:text-6xl lg:text-7xl font-serif font-bold leading-[1.1] text-[#1a2a6c]">
                    Trouve ta voie, <br />
                    <span className="relative inline-block">
                      dessine ton futur.
                      <motion.div 
                        initial={{ width: 0 }}
                        whileInView={{ width: '100%' }}
                        transition={{ duration: 1, delay: 0.5 }}
                        className="absolute -bottom-2 left-0 h-3 bg-[#f4d03f] -z-10"
                      />
                    </span>
                  </h1>
                  <p className="text-xl text-slate-600 max-w-xl leading-relaxed font-serif italic">
                    "L'orientation n'est pas une destination, c'est un voyage." Découvrez le parcours qui correspond à vos talents naturels.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4 pt-4">
                    <button 
                      onClick={handleStart}
                      className="group bg-brand-600 text-white px-8 py-4 rounded-2xl text-lg font-semibold hover:bg-brand-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-brand-200"
                    >
                      Choisir mon test
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </button>
                    <button className="px-8 py-4 rounded-2xl text-lg font-semibold text-slate-600 hover:bg-slate-100 transition-all">
                      En savoir plus
                    </button>
                  </div>
                </div>
                <div className="relative hidden lg:block">
                  <div className="absolute -top-20 -right-20 w-64 h-64 bg-brand-200 rounded-full blur-3xl opacity-50" />
                  <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-indigo-200 rounded-full blur-3xl opacity-50" />
                  <div className="relative glass-card rounded-[2rem] p-8 space-y-6 rotate-2 hover:rotate-0 transition-transform duration-500">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600">
                        <CheckCircle2 className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900">Profil Analytique</h3>
                        <p className="text-xs text-slate-500">Match à 98% avec Data Scientist</p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 w-[98%]" />
                      </div>
                      <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        <span>Logique</span>
                        <span>98%</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                        <Brain className="w-4 h-4 text-brand-600 mb-2" />
                        <p className="text-[10px] font-bold text-slate-400 uppercase">Compétence</p>
                        <p className="text-xs font-semibold">Algorithmique</p>
                      </div>
                      <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                        <Target className="w-4 h-4 text-brand-600 mb-2" />
                        <p className="text-[10px] font-bold text-slate-400 uppercase">Objectif</p>
                        <p className="text-xs font-semibold">Innovation</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* How it works section */}
              <div id="how-it-works" className="mt-32 pt-20 border-t border-slate-200">
                <div className="text-center mb-16">
                  <h2 className="text-4xl font-serif font-bold text-[#1a2a6c] mb-4 underline decoration-[#f4d03f] decoration-4 underline-offset-8">Comment ça marche ?</h2>
                  <p className="text-slate-600 max-w-xl mx-auto font-serif italic">Trois étapes simples pour tracer ton chemin vers la réussite.</p>
                </div>
                <div className="grid md:grid-cols-3 gap-12">
                  {[
                    { step: "01", title: "Réponds au quiz", desc: "Un questionnaire rapide sur tes goûts, tes forces et tes envies." },
                    { step: "02", title: "Analyse par l'IA", desc: "Notre intelligence artificielle analyse ton profil en profondeur." },
                    { step: "03", title: "Reçois ton rapport", desc: "Une liste personnalisée de métiers et d'écoles faite pour toi." }
                  ].map((item, i) => (
                    <div key={i} className="relative">
                      <div className="text-8xl font-serif font-black text-slate-100 absolute -top-10 -left-4 z-0">
                        {item.step}
                      </div>
                      <div className="relative z-10">
                        <h3 className="text-xl font-bold text-slate-900 mb-3">{item.title}</h3>
                        <p className="text-slate-600 leading-relaxed">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {step === 'plans' && (
            <motion.div 
              key="plans"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-5xl mx-auto px-4 py-20"
            >
              <div className="text-center mb-16">
                <h2 className="text-4xl font-serif font-medium text-slate-900 mb-4">Choisis ton parcours</h2>
                <p className="text-slate-600 max-w-xl mx-auto">Trois niveaux d'accompagnement pour s'adapter à tes besoins et tes ambitions.</p>
              </div>
              <div className="grid md:grid-cols-3 gap-8 items-stretch">
                {PLANS.map((plan) => (
                  <div key={plan.id} className={cn(
                    "bg-white p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] border-2 transition-all flex flex-col",
                    plan.id === 'premium' ? "border-brand-600 shadow-xl md:scale-105 relative z-10" : "border-slate-100 shadow-sm hover:shadow-md"
                  )}>
                    {plan.id === 'premium' && (
                      <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-brand-600 text-white px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest">
                        Conseillé
                      </div>
                    )}
                    <h3 className="text-2xl font-bold text-slate-900 mb-2">{plan.name}</h3>
                    <p className="text-3xl font-serif font-bold text-brand-600 mb-4">{plan.price}</p>
                    <p className="text-slate-500 text-sm mb-6 leading-relaxed">{plan.desc}</p>
                    <ul className="space-y-3 mb-8 flex-grow">
                      {plan.features.map((feature, i) => (
                        <li key={i} className="flex items-center gap-2 text-sm text-slate-600">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                    <button 
                      onClick={() => selectPlan(plan)}
                      className={cn(
                        "w-full py-4 rounded-2xl font-bold transition-all",
                        plan.id === 'premium' ? "bg-brand-600 text-white hover:bg-brand-700" : "bg-slate-900 text-white hover:bg-slate-800"
                      )}
                    >
                      Choisir ce plan
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {step === 'payment' && selectedPlan && (
            <motion.div 
              key="payment"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="max-w-xl mx-auto px-4 py-12"
            >
              <div className="bg-white p-6 sm:p-10 rounded-[2rem] shadow-2xl border-2 border-[#1a2a6c]/10 relative">
                {/* Decorative school sticker */}
                <div className="absolute -top-4 -right-4 w-16 h-16 bg-[#f4d03f] border-2 border-[#1a2a6c] rounded-lg shadow-[4px_4px_0px_0px_rgba(26,42,108,1)] flex items-center justify-center rotate-12 z-20">
                  <CheckCircle2 className="w-8 h-8 text-[#1a2a6c]" />
                </div>

                <button 
                  onClick={() => setStep('quiz')}
                  className="mb-8 text-slate-500 hover:text-brand-600 flex items-center gap-2 font-medium"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Retour au quiz
                </button>

                <div className="text-center mb-10">
                  <h2 className="text-3xl font-serif font-bold text-[#1a2a6c] mb-2 underline decoration-[#f4d03f] decoration-4 underline-offset-4">Validation du Paiement</h2>
                  <p className="text-slate-600 font-serif italic">Finalise ton inscription pour recevoir ton rapport complet.</p>
                </div>
                
                <div className="space-y-8">
                  {/* Instructions */}
                  <div className="p-6 bg-[#fdfcf0] rounded-2xl border-2 border-[#1a2a6c] shadow-[4px_4px_0px_0px_rgba(26,42,108,1)]">
                    <p className="text-xs font-bold text-[#1a2a6c] uppercase tracking-widest mb-4 flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-[#f4d03f]" />
                      Instructions de paiement
                    </p>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-slate-600">Offre choisie :</span>
                        <span className="font-bold text-[#1a2a6c]">{selectedPlan.name}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-slate-600">Montant à payer :</span>
                        <span className="text-xl font-serif font-bold text-[#2d5a27]">{selectedPlan.price}</span>
                      </div>
                      <div className="pt-4 border-t-2 border-[#1a2a6c]/10">
                        <p className="text-sm text-slate-600 mb-2 font-medium">Effectue le dépôt sur ce numéro :</p>
                        <div className="flex items-center justify-center gap-4 bg-white py-3 border-2 border-[#1a2a6c] rounded-xl">
                          <p className="text-2xl font-mono font-bold text-[#1a2a6c]">01 40 76 16 60</p>
                        </div>
                        <p className="text-[10px] text-center text-slate-400 mt-2 italic">(Nom du compte : Griot Orientation)</p>
                      </div>
                    </div>
                  </div>

                  {/* Payment Methods */}
                  <div className="grid grid-cols-2 gap-4">
                    <button 
                      onClick={() => setPaymentMethod('wave')}
                      className={cn(
                        "py-3 rounded-xl border-2 font-bold transition-all flex items-center justify-center gap-2",
                        paymentMethod === 'wave' ? "bg-blue-500 text-white border-blue-600 shadow-[2px_2px_0px_0px_rgba(30,58,138,1)]" : "bg-white text-slate-400 border-slate-200"
                      )}
                    >
                      Wave
                    </button>
                    <button 
                      disabled
                      className="py-3 rounded-xl border-2 font-bold bg-slate-50 text-slate-300 border-slate-100 flex items-center justify-center gap-2 cursor-not-allowed"
                    >
                      Orange (Bientôt)
                    </button>
                  </div>

                  {/* Form */}
                  <div className="space-y-6 pt-6 border-t-2 border-slate-100">
                    <h3 className="text-sm font-bold text-[#1a2a6c] uppercase tracking-widest flex items-center gap-2">
                       <HelpCircle className="w-4 h-4" />
                       J'ai payé, voici mes détails :
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2 ml-1">Nom du payeur</label>
                        <input 
                          type="text"
                          value={`${answers.firstName} ${answers.lastName}`}
                          readOnly
                          className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-xl outline-none text-slate-500 font-medium"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2 ml-1">Téléphone utilisé</label>
                        <input 
                          type="tel"
                          value={answers.phoneNumber}
                          onChange={(e) => setAnswers(prev => ({ ...prev, phoneNumber: e.target.value }))}
                          placeholder="01 02..."
                          className="w-full px-4 py-3 bg-[#fdfcf0] border-2 border-[#1a2a6c] rounded-xl focus:bg-white outline-none transition-all font-medium"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2 ml-1">Référence de Transaction (ID)</label>
                      <input 
                        type="text"
                        value={transactionId}
                        onChange={(e) => setTransactionId(e.target.value)}
                        placeholder="Ex: 874522-XP9"
                        className="w-full px-4 py-4 bg-[#fdfcf0] border-2 border-[#1a2a6c] rounded-xl focus:bg-white outline-none transition-all font-mono font-bold text-[#1a2a6c]"
                      />
                      <p className="text-[10px] text-slate-400 mt-2 italic flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        Vérifie bien ton reçu Wave pour copier l'ID correct.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-10">
                  <button 
                    onClick={confirmPayment}
                    disabled={!transactionId || transactionId.length < 5 || !answers.phoneNumber}
                    className="w-full bg-[#2d5a27] text-white py-5 rounded-2xl font-bold hover:bg-[#1e3d1a] transition-all shadow-[6px_6px_0px_0px_rgba(26,42,108,1)] border-2 border-[#1a2a6c] disabled:opacity-50 disabled:shadow-none flex items-center justify-center gap-3 active:translate-x-1 active:translate-y-1 active:shadow-none"
                  >
                    Valider mon paiement
                    <ArrowRight className="w-5 h-5" />
                  </button>
                  <p className="text-center text-[10px] text-slate-400 mt-6 px-4">
                    En validant, tu attestes que le dépôt de {selectedPlan.price} a été effectué. Toute fausse déclaration entraînera l'annulation de la demande.
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {step === 'consultation' && (
            <motion.div 
              key="consultation"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-3xl mx-auto px-4 py-20 text-center"
            >
              <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 mx-auto mb-8">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h2 className="text-4xl font-serif font-medium text-slate-900 mb-4">Demande Enregistrée !</h2>
              <p className="text-xl text-slate-600 mb-6">Un conseiller Griot va te contacter dans les prochaines 24h sur ton numéro de téléphone pour fixer ton rendez-vous.</p>
              
              <div className="bg-slate-100 p-4 rounded-2xl mb-8 inline-block">
                <p className="text-xs text-slate-500 uppercase font-bold tracking-widest mb-1">Téléphone de contact</p>
                <p className="text-lg font-mono font-bold text-slate-700">{answers.phoneNumber || "N/A"}</p>
              </div>

              <div className="bg-white p-8 rounded-3xl border border-slate-200 text-left space-y-6 mb-8">
                <div>
                  <h3 className="font-bold text-slate-900 mb-4">Options de consultation</h3>
                  <ul className="space-y-3">
                    <li className="flex items-start gap-3 text-slate-600">
                      <div className="w-6 h-6 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">1</div>
                      <span><strong>Appel + WhatsApp :</strong> Suivi personnalisé après l'appel initial.</span>
                    </li>
                    <li className="flex items-start gap-3 text-slate-600">
                      <div className="w-6 h-6 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">2</div>
                      <span><strong>Rencontre Physique :</strong> Possible selon ta localisation (à convenir lors de l'appel).</span>
                    </li>
                    <li className="flex items-start gap-3 text-slate-600">
                      <div className="w-6 h-6 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">3</div>
                      <span><strong>Plan d'action :</strong> Remise d'un document stratégique complet.</span>
                    </li>
                  </ul>
                </div>

                <button 
                  onClick={() => window.open(`https://wa.me/2250140761660?text=Bonjour, je viens de m'inscrire pour une consultation sur Griot Orientation. Mon nom est : ${answers.firstName} ${answers.lastName}.`, '_blank')}
                  className="w-full bg-[#25D366] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-all shadow-lg shadow-green-100"
                >
                  Me connecter sur WhatsApp
                </button>
              </div>
              <button 
                onClick={() => setStep('landing')}
                className="mt-12 text-brand-600 font-bold hover:underline"
              >
                Retour à l'accueil
              </button>
            </motion.div>
          )}

          {step === 'jobs' && (
            <motion.div 
              key="jobs"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-7xl mx-auto px-4 py-20"
            >
              <div className="text-center mb-16">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 text-brand-700 text-xs font-bold uppercase tracking-wider mb-6">
                  <Briefcase className="w-3 h-3" />
                  Carrières & Avenir
                </div>
                <h1 className="text-5xl font-serif font-medium text-slate-900 mb-6">Explore les Métiers du Futur</h1>
                <p className="text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
                  Découvre les professions qui recrutent et celles qui émergent grâce aux nouvelles technologies.
                </p>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {JOBS_DATA.map((job, i) => (
                  <button 
                    key={i} 
                    onClick={() => setSelectedJob(job)}
                    className="bg-white p-8 rounded-[2rem] border border-slate-200 hover:border-brand-300 transition-all shadow-sm hover:shadow-xl group text-left"
                  >
                    <div className="w-14 h-14 bg-brand-50 rounded-2xl flex items-center justify-center text-brand-600 mb-6 group-hover:scale-110 transition-transform">
                      {job.icon}
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-3">{job.title}</h3>
                    <p className="text-slate-600 leading-relaxed mb-6">{job.desc}</p>
                    <div className="mt-auto flex items-center gap-2 text-brand-600 font-bold text-sm">
                      Voir les détails
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </button>
                ))}
              </div>
              <div className="mt-20 text-center">
                <button 
                  onClick={handleStart}
                  className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-bold hover:bg-slate-800 transition-all"
                >
                  Trouver mon métier idéal
                </button>
              </div>

              <AnimatePresence>
                {selectedJob && (
                  <div className="fixed inset-0 z-[60] flex items-center justify-center px-4">
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      onClick={() => setSelectedJob(null)}
                      className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
                    />
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.9, y: 20 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9, y: 20 }}
                      className="relative bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden"
                    >
                      <button 
                        onClick={() => setSelectedJob(null)}
                        className="absolute top-6 right-6 p-2 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 transition-all z-10"
                      >
                        <X className="w-5 h-5" />
                      </button>
                      
                      <div className="p-8 sm:p-12">
                        <div className="flex items-center gap-4 mb-8">
                          <div className="w-16 h-16 bg-brand-50 rounded-2xl flex items-center justify-center text-brand-600">
                            {selectedJob.icon}
                          </div>
                          <div>
                            <h2 className="text-3xl font-serif font-medium text-slate-900">{selectedJob.title}</h2>
                            <p className="text-brand-600 font-bold text-sm uppercase tracking-widest">Métier d'Avenir</p>
                          </div>
                        </div>

                        <div className="space-y-8">
                          <div>
                            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Compétences Clés</h3>
                            <div className="flex flex-wrap gap-2">
                              {selectedJob.skills.map((skill: string) => (
                                <span key={skill} className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-sm font-medium">
                                  {skill}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="grid sm:grid-cols-2 gap-8">
                            <div>
                              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Évolution</h3>
                              <p className="text-slate-600 leading-relaxed">{selectedJob.evolution}</p>
                            </div>
                            <div>
                              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Salaire Moyen</h3>
                              <p className="text-brand-600 font-bold text-lg">{selectedJob.salary}</p>
                            </div>
                          </div>
                        </div>

                        <div className="mt-10 pt-8 border-t border-slate-100">
                          <button 
                            onClick={() => {
                              setSelectedJob(null);
                              handleStart();
                            }}
                            className="w-full bg-brand-600 text-white py-4 rounded-2xl font-bold hover:bg-brand-700 transition-all shadow-lg shadow-brand-100"
                          >
                            Tester ma compatibilité
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {step === 'schools' && (
            <motion.div 
              key="schools"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-7xl mx-auto px-4 py-20"
            >
              <div className="text-center mb-16">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold uppercase tracking-wider mb-6">
                  <GraduationCap className="w-3 h-3" />
                  Éducation & Excellence
                </div>
                <h1 className="text-5xl font-serif font-medium text-slate-900 mb-6">Les Meilleures Écoles & Universités</h1>
                <p className="text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
                  Trouve l'établissement qui correspond à tes ambitions académiques et professionnelles.
                </p>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {SCHOOLS_DATA.map((school, i) => (
                  <button 
                    key={i} 
                    onClick={() => setSelectedSchool(school)}
                    className="bg-white p-8 rounded-[2rem] border border-slate-200 hover:border-indigo-300 transition-all shadow-sm hover:shadow-xl group text-left"
                  >
                    <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 mb-6 group-hover:scale-110 transition-transform">
                      {school.icon}
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-3">{school.title}</h3>
                    <p className="text-slate-600 leading-relaxed">{school.desc}</p>
                    <div className="mt-6 flex items-center gap-2 text-indigo-600 font-bold text-sm">
                      En savoir plus
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </button>
                ))}
              </div>
              <div className="mt-20 text-center">
                <button 
                  onClick={handleStart}
                  className="bg-brand-600 text-white px-8 py-4 rounded-2xl font-bold hover:bg-brand-700 transition-all"
                >
                  Découvrir mon école
                </button>
              </div>

              <AnimatePresence>
                {selectedSchool && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      onClick={() => setSelectedSchool(null)}
                      className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
                    />
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.9, y: 20 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9, y: 20 }}
                      className="relative bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden"
                    >
                      <button 
                        onClick={() => setSelectedSchool(null)}
                        className="absolute top-6 right-6 p-2 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 transition-all z-10"
                      >
                        <X className="w-5 h-5" />
                      </button>
                      
                      <div className="p-8 sm:p-12">
                        <div className="flex items-center gap-4 mb-8">
                          <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
                            {selectedSchool.icon}
                          </div>
                          <div>
                            <h2 className="text-3xl font-serif font-medium text-slate-900">{selectedSchool.title}</h2>
                            <p className="text-indigo-600 font-bold text-sm uppercase tracking-widest">Filière d'Excellence</p>
                          </div>
                        </div>

                        <div className="space-y-8">
                          <div>
                            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Présentation</h3>
                            <p className="text-slate-600 leading-relaxed">{selectedSchool.details}</p>
                          </div>

                          <div className="grid sm:grid-cols-2 gap-8">
                            <div>
                              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Programmes Phares</h3>
                              <ul className="space-y-2">
                                {selectedSchool.programs.map((prog, i) => (
                                  <li key={i} className="flex items-center gap-2 text-slate-700 font-medium">
                                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                                    {prog}
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <div>
                              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Points Forts</h3>
                              <ul className="space-y-2">
                                {selectedSchool.advantages.map((adv, i) => (
                                  <li key={i} className="flex items-center gap-2 text-slate-700 font-medium">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                    {adv}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>

                        <div className="mt-12 pt-8 border-t border-slate-100 flex flex-col sm:flex-row gap-4">
                          <button 
                            onClick={handleStart}
                            className="flex-1 bg-brand-600 text-white py-4 rounded-2xl font-bold hover:bg-brand-700 transition-all shadow-lg shadow-brand-200"
                          >
                            Lancer mon diagnostic
                          </button>
                          <button 
                            onClick={() => setSelectedSchool(null)}
                            className="flex-1 bg-slate-100 text-slate-600 py-4 rounded-2xl font-bold hover:bg-slate-200 transition-all"
                          >
                            Fermer
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {step === 'quiz' && (
            <motion.div 
              key="quiz"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="max-w-3xl mx-auto px-4 py-12"
            >
              <div className="mb-8 sm:mb-12">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 mb-4">
                  <div>
                    <p className="text-brand-600 font-bold text-xs sm:text-sm uppercase tracking-widest mb-1">Étape {quizStep + 1} sur {maxQuizSteps + 1}</p>
                    <h2 className="text-2xl sm:text-3xl font-serif font-medium text-slate-900 mb-2">
                      {quizStep === 0 && "Qui es-tu ?"}
                      {quizStep === 1 && "Quel est ton niveau actuel ?"}
                      {quizStep === 2 && "Quelle est ta série ?"}
                      {quizStep === 3 && "Parle-nous de tes études"}
                      {quizStep === 4 && "Quelles branches & filières t'intéressent ?"}
                      {quizStep === 5 && "Comment aimes-tu travailler ?"}
                      {quizStep === 6 && "Quel est ton style de réflexion ?"}
                      {quizStep === 7 && "Quels sont tes objectifs de vie ?"}
                      {quizStep === 8 && "Quels sont tes traits de personnalité ?"}
                      {quizStep === 9 && "Quelles sont tes valeurs de carrière ?"}
                      {quizStep === 10 && "Quelles notions maîtrises-tu ?"}
                    </h2>
                    <p className="text-slate-500 text-sm italic">
                      {quizStep < 8 ? QUIZ_TIPS[quizStep] : (quizStep === 8 ? "💡 Ta personnalité définit comment tu interagis avec ton environnement professionnel." : (quizStep === 9 ? "💡 Tes valeurs sont le moteur de ta motivation à long terme." : "💡 Précise tes points forts académiques pour affiner les recommandations."))}
                    </p>
                  </div>
                </div>
                <div className="relative h-2 w-full bg-slate-200 rounded-full overflow-hidden mb-2">
                  <motion.div 
                    className="absolute inset-y-0 left-0 bg-brand-600"
                    initial={{ width: 0 }}
                    animate={{ width: `${((quizStep + 1) / (maxQuizSteps + 1)) * 100}%` }}
                  />
                </div>
                <div className="flex justify-between px-1">
                  {[...Array(maxQuizSteps + 1)].map((_, i) => (
                    <div 
                      key={i} 
                      className={cn(
                        "w-2 h-2 rounded-full transition-all duration-300",
                        i <= quizStep ? "bg-brand-600 scale-125" : "bg-slate-300"
                      )}
                    />
                  ))}
                </div>
              </div>

              <div className="min-h-[400px]">
                {quizStep === 0 && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Prénom</label>
                        <input 
                          type="text"
                          value={answers.firstName}
                          onChange={(e) => setAnswers(prev => ({ ...prev, firstName: e.target.value }))}
                          placeholder="Ton prénom"
                          className="w-full px-4 py-4 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-brand-500 outline-none transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Nom</label>
                        <input 
                          type="text"
                          value={answers.lastName}
                          onChange={(e) => setAnswers(prev => ({ ...prev, lastName: e.target.value }))}
                          placeholder="Ton nom"
                          className="w-full px-4 py-4 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-brand-500 outline-none transition-all"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Numéro de téléphone</label>
                      <input 
                        type="tel"
                        value={answers.phoneNumber}
                        onChange={(e) => setAnswers(prev => ({ ...prev, phoneNumber: e.target.value }))}
                        placeholder="Ex: 01 02 03 04 05"
                        className="w-full px-4 py-4 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-brand-500 outline-none transition-all"
                      />
                    </div>
                  </div>
                )}

                {quizStep === 1 && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {ACADEMIC_LEVELS.map(level => (
                      <button
                        key={level}
                        onClick={() => setAnswers(prev => ({ ...prev, academicLevel: level }))}
                        className={cn(
                          "p-8 rounded-2xl border-2 text-center transition-all duration-200",
                          answers.academicLevel === level
                            ? "border-brand-600 bg-brand-50 text-brand-700 shadow-md"
                            : "border-slate-200 hover:border-slate-300 bg-white"
                        )}
                      >
                        <span className="font-bold text-xl">{level}</span>
                      </button>
                    ))}
                  </div>
                )}

                {quizStep === 2 && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      {ACADEMIC_SERIES.map(series => (
                        <button
                          key={series}
                          onClick={() => setAnswers(prev => ({ ...prev, academicSeries: series }))}
                          className={cn(
                            "p-6 rounded-2xl border-2 text-center transition-all duration-200",
                            answers.academicSeries === series
                              ? "border-brand-600 bg-brand-50 text-brand-700 shadow-md"
                              : "border-slate-200 hover:border-slate-300 bg-white"
                          )}
                        >
                          <span className="font-bold text-xl">{series}</span>
                        </button>
                      ))}
                    </div>
                    {answers.academicSeries === 'Autre' && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-4 bg-white rounded-2xl border-2 border-brand-200"
                      >
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Précise ta série technique ou autre</label>
                        <input
                          type="text"
                          value={customSeries}
                          onChange={(e) => setCustomSeries(e.target.value)}
                          placeholder="Ex: G2, F3, E..."
                          className="w-full p-3 rounded-xl border border-slate-200 focus:border-brand-600 outline-none"
                        />
                      </motion.div>
                    )}
                  </div>
                )}

                {quizStep === 3 && (
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 uppercase tracking-wider mb-3">Ta Nationalité</label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
                        {NATIONALITIES.map(nat => (
                          <button
                            key={nat}
                            onClick={() => setAnswers(prev => ({ ...prev, nationality: nat }))}
                            className={cn(
                              "px-3 py-2 rounded-xl text-xs font-semibold border transition-all",
                              answers.nationality === nat
                                ? "bg-brand-600 text-white border-brand-600"
                                : "bg-white text-slate-600 border-slate-200 hover:border-brand-300"
                            )}
                          >
                            {nat}
                          </button>
                        ))}
                      </div>
                      {answers.nationality === 'Autre' && (
                        <input
                          type="text"
                          value={customNationality}
                          onChange={(e) => setCustomNationality(e.target.value)}
                          placeholder="Précise ta nationalité..."
                          className="w-full p-3 rounded-xl border border-slate-200 focus:border-brand-600 outline-none text-sm"
                        />
                      )}
                    </div>
                    <div>
                      <div className="flex justify-between items-center mb-3">
                        <label className="block text-sm font-bold text-slate-700 uppercase tracking-wider">Tes matières préférées</label>
                        <button 
                          onClick={() => {
                            const all = SUBJECT_SUGGESTIONS[answers.academicSeries || "Autre"].join(', ');
                            setAnswers(prev => ({ ...prev, favoriteSubjects: all }));
                          }}
                          className="text-xs font-bold text-brand-600 hover:underline"
                        >
                          Tout sélectionner
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2 mb-4">
                        {SUBJECT_SUGGESTIONS[answers.academicSeries || "Autre"].map(subject => (
                          <button
                            key={subject}
                            onClick={() => {
                              const current = answers.favoriteSubjects.split(',').map(s => s.trim()).filter(Boolean);
                              if (current.includes(subject)) {
                                setAnswers(prev => ({ ...prev, favoriteSubjects: current.filter(s => s !== subject).join(', ') }));
                              } else {
                                setAnswers(prev => ({ ...prev, favoriteSubjects: [...current, subject].join(', ') }));
                              }
                            }}
                            className={cn(
                              "px-3 py-1.5 rounded-full text-xs font-semibold border transition-all",
                              answers.favoriteSubjects.includes(subject)
                                ? "bg-brand-600 text-white border-brand-600"
                                : "bg-white text-slate-600 border-slate-200 hover:border-brand-300"
                            )}
                          >
                            {subject}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between items-center mb-3">
                        <label className="block text-sm font-bold text-slate-700 uppercase tracking-wider">Tes difficultés</label>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {DIFFICULTIES_OPTIONS.map(diff => (
                          <button
                            key={diff}
                            onClick={() => {
                              const current = answers.difficulties.split(',').map(s => s.trim()).filter(Boolean);
                              if (current.includes(diff)) {
                                setAnswers(prev => ({ ...prev, difficulties: current.filter(s => s !== diff).join(', ') }));
                              } else {
                                setAnswers(prev => ({ ...prev, difficulties: [...current, diff].join(', ') }));
                              }
                            }}
                            className={cn(
                              "px-3 py-1.5 rounded-full text-xs font-semibold border transition-all",
                              answers.difficulties.includes(diff)
                                ? "bg-red-600 text-white border-red-600"
                                : "bg-white text-slate-600 border-slate-200 hover:border-red-300"
                            )}
                          >
                            {diff}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {quizStep === 4 && (
                  <div className="space-y-4">
                    <div className="bg-brand-50 p-4 rounded-2xl border border-brand-100 mb-6">
                      <p className="text-sm text-brand-800 flex items-start gap-2">
                        <Compass className="w-5 h-5 shrink-0 mt-0.5" />
                        <span>
                          Basé sur ta série <strong>{answers.academicSeries}</strong> et tes matières préférées, voici les domaines qui te correspondent le mieux. Tu peux en choisir plusieurs.
                        </span>
                      </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {(() => {
                        const favoriteSubjects = answers.favoriteSubjects.split(',').map(s => s.trim()).filter(Boolean);
                        const derivedInterests = favoriteSubjects.flatMap(subject => SUBJECT_TO_INTERESTS[subject] || []);
                        const seriesInterests = INTERESTS_BY_SERIES[answers.academicSeries] || INTERESTS_BY_SERIES["Autre"];
                        
                        // Combine both to ensure series-based interests are always available
                        const allInterests = [...new Set([...derivedInterests, ...seriesInterests])];

                        return allInterests.map(option => (
                          <motion.button
                            key={option}
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.98 }}
                            animate={{ 
                              scale: answers.interests.includes(option) ? 1.02 : 1,
                            }}
                            onClick={() => toggleSelection('interests', option)}
                            className={cn(
                              "p-6 rounded-2xl border-2 text-left transition-all duration-200 relative overflow-hidden",
                              answers.interests.includes(option)
                                ? "border-brand-600 bg-brand-50 text-brand-700 shadow-md"
                                : "border-slate-200 hover:border-slate-300 bg-white"
                            )}
                          >
                            <div className="flex items-center justify-between relative z-10">
                              <span className="font-semibold">{option}</span>
                              {answers.interests.includes(option) && <CheckCircle2 className="w-5 h-5 text-brand-600" />}
                            </div>
                            {answers.interests.includes(option) && (
                              <motion.div 
                                layoutId="active-bg"
                                className="absolute inset-0 bg-brand-600/5 z-0"
                              />
                            )}
                          </motion.button>
                        ));
                      })()}
                    </div>
                  </div>
                )}

                {quizStep === 5 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {WORK_PREFERENCES.map(pref => (
                      <motion.button
                        key={pref}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.98 }}
                        animate={{ 
                          scale: answers.preferences.includes(pref) ? 1.02 : 1,
                        }}
                        onClick={() => {
                          const current = answers.preferences.split(',').map(s => s.trim()).filter(Boolean);
                          if (current.includes(pref)) {
                            setAnswers(prev => ({ ...prev, preferences: current.filter(s => s !== pref).join(', ') }));
                          } else {
                            setAnswers(prev => ({ ...prev, preferences: [...current, pref].join(', ') }));
                          }
                        }}
                        className={cn(
                          "p-6 rounded-2xl border-2 text-left transition-all duration-200",
                          answers.preferences.includes(pref)
                            ? "border-brand-600 bg-brand-50 text-brand-700 shadow-md"
                            : "border-slate-200 hover:border-slate-300 bg-white"
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold">{pref}</span>
                          {answers.preferences.includes(pref) && <CheckCircle2 className="w-5 h-5" />}
                        </div>
                      </motion.button>
                    ))}
                  </div>
                )}

                {quizStep === 6 && (
                  <div className="grid gap-4">
                    {THINKING_STYLES.map(style => (
                      <button
                        key={style.id}
                        onClick={() => setAnswers(prev => ({ ...prev, thinkingStyle: style.label }))}
                        className={cn(
                          "p-6 rounded-2xl border-2 text-left transition-all duration-200",
                          answers.thinkingStyle === style.label
                            ? "border-brand-600 bg-brand-50 text-brand-700 shadow-md"
                            : "border-slate-200 hover:border-slate-300 bg-white"
                        )}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-lg">{style.label}</span>
                          {answers.thinkingStyle === style.label && <CheckCircle2 className="w-5 h-5" />}
                        </div>
                        <p className="text-sm text-slate-500">{style.desc}</p>
                      </button>
                    ))}
                  </div>
                )}

                {quizStep === 7 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {LIFE_GOALS.map(goal => (
                      <motion.button
                        key={goal}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.98 }}
                        animate={{ 
                          scale: answers.lifeGoals.includes(goal) ? 1.02 : 1,
                        }}
                        onClick={() => {
                          const current = answers.lifeGoals.split(',').map(s => s.trim()).filter(Boolean);
                          if (current.includes(goal)) {
                            setAnswers(prev => ({ ...prev, lifeGoals: current.filter(s => s !== goal).join(', ') }));
                          } else {
                            setAnswers(prev => ({ ...prev, lifeGoals: [...current, goal].join(', ') }));
                          }
                        }}
                        className={cn(
                          "p-6 rounded-2xl border-2 text-left transition-all duration-200",
                          answers.lifeGoals.includes(goal)
                            ? "border-brand-600 bg-brand-50 text-brand-700 shadow-md"
                            : "border-slate-200 hover:border-slate-300 bg-white"
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold">{goal}</span>
                          {answers.lifeGoals.includes(goal) && <CheckCircle2 className="w-5 h-5" />}
                        </div>
                      </motion.button>
                    ))}
                  </div>
                )}

                {quizStep === 8 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {PERSONALITY_TRAITS.map(trait => (
                      <motion.button
                        key={trait}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.98 }}
                        animate={{ 
                          scale: answers.personality?.includes(trait) ? 1.02 : 1,
                        }}
                        onClick={() => toggleSelection('personality', trait)}
                        className={cn(
                          "p-6 rounded-2xl border-2 text-left transition-all duration-200",
                          answers.personality?.includes(trait)
                            ? "border-brand-600 bg-brand-50 text-brand-700 shadow-md"
                            : "border-slate-200 hover:border-slate-300 bg-white"
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold">{trait}</span>
                          {answers.personality?.includes(trait) && <CheckCircle2 className="w-5 h-5 text-brand-600" />}
                        </div>
                      </motion.button>
                    ))}
                  </div>
                )}

                {quizStep === 9 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {CAREER_VALUES.map(value => (
                      <motion.button
                        key={value}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.98 }}
                        animate={{ 
                          scale: answers.values?.includes(value) ? 1.02 : 1,
                        }}
                        onClick={() => toggleSelection('values', value)}
                        className={cn(
                          "p-6 rounded-2xl border-2 text-left transition-all duration-200",
                          answers.values?.includes(value)
                            ? "border-brand-600 bg-brand-50 text-brand-700 shadow-md"
                            : "border-slate-200 hover:border-slate-300 bg-white"
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold">{value}</span>
                          {answers.values?.includes(value) && <CheckCircle2 className="w-5 h-5 text-brand-600" />}
                        </div>
                      </motion.button>
                    ))}
                  </div>
                )}

                {quizStep === 10 && (
                  <div className="space-y-6">
                    <p className="text-sm text-slate-500 mb-4">Sélectionne les notions que tu maîtrises le mieux dans tes matières préférées.</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {answers.favoriteSubjects.split(',').map(s => s.trim()).filter(Boolean).flatMap(subject => {
                        const notions = getNotionsForSubject(subject, answers.academicSeries, answers.academicLevel);
                        return notions.map(notion => (
                          <motion.button
                            key={`${subject}-${notion}`}
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.98 }}
                            animate={{ 
                              scale: answers.masteredNotions?.includes(notion) ? 1.02 : 1,
                            }}
                            onClick={() => toggleSelection('masteredNotions', notion)}
                            className={cn(
                              "p-4 rounded-xl border-2 text-left transition-all duration-200",
                              answers.masteredNotions?.includes(notion)
                                ? "border-brand-600 bg-brand-50 text-brand-700 shadow-md"
                                : "border-slate-200 hover:border-slate-300 bg-white"
                            )}
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{subject}</p>
                                <span className="font-semibold text-sm">{notion}</span>
                              </div>
                              {answers.masteredNotions?.includes(notion) && <CheckCircle2 className="w-4 h-4 text-brand-600" />}
                            </div>
                          </motion.button>
                        ));
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-8 sm:mt-12 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4">
                <button
                  onClick={prevQuizStep}
                  disabled={quizStep === 0}
                  className="flex items-center justify-center gap-2 text-slate-500 font-semibold hover:text-slate-800 disabled:opacity-0 transition-all py-2"
                >
                  <ChevronLeft className="w-5 h-5" />
                  Précédent
                </button>
                <button
                  onClick={nextQuizStep}
                  disabled={
                    (quizStep === 0 && (!answers.firstName.trim() || !answers.lastName.trim() || !answers.phoneNumber.trim())) ||
                    (quizStep === 1 && !answers.academicLevel) ||
                    (quizStep === 2 && (!answers.academicSeries || (answers.academicSeries === 'Autre' && !customSeries.trim()))) ||
                    (quizStep === 3 && (!answers.favoriteSubjects.trim() || !answers.difficulties.trim() || !answers.nationality.trim() || (answers.nationality === 'Autre' && !customNationality.trim()))) ||
                    (quizStep === 4 && answers.interests.length === 0) ||
                    (quizStep === 5 && !answers.preferences.trim()) ||
                    (quizStep === 6 && !answers.thinkingStyle) ||
                    (quizStep === 7 && !answers.lifeGoals.trim()) ||
                    (quizStep === 8 && (answers.personality?.length || 0) === 0) ||
                    (quizStep === 9 && (answers.values?.length || 0) === 0) ||
                    (quizStep === 10 && (answers.masteredNotions?.length || 0) === 0)
                  }
                  className="bg-brand-600 text-white px-8 py-4 rounded-2xl font-bold hover:bg-brand-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-brand-100 disabled:opacity-50 disabled:shadow-none"
                >
                  {quizStep === maxQuizSteps ? "Générer mon rapport" : "Suivant"}
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          )}

          {step === 'loading' && (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-xl mx-auto px-4 py-32 text-center"
            >
              <div className="relative inline-block mb-8">
                <div className="absolute inset-0 bg-brand-200 rounded-full blur-2xl animate-pulse" />
                <Loader2 className="w-16 h-16 text-brand-600 animate-spin relative" />
              </div>
              <h2 className="text-3xl font-serif font-medium text-slate-900 mb-4">Analyse de ton profil en cours...</h2>
              <p className="text-slate-500 text-lg">Griot croise tes réponses avec des milliers de parcours académiques et professionnels pour te proposer les meilleures options.</p>
              
              <div className="mt-12 space-y-4 max-w-xs mx-auto">
                {[
                  "Identification des profils dominants",
                  "Recherche des filières compatibles",
                  "Sélection des métiers d'avenir",
                  "Rédaction du rapport personnalisé"
                ].map((text, i) => (
                  <div key={i} className="flex items-center gap-3 text-left">
                    <div className="w-5 h-5 rounded-full border-2 border-brand-200 flex items-center justify-center">
                      <div className="w-2 h-2 bg-brand-600 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.2}s` }} />
                    </div>
                    <span className="text-sm font-medium text-slate-600">{text}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {step === 'results' && report && (
            <motion.div 
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-5xl mx-auto px-4 py-12"
            >
              <div className="flex justify-start mb-8">
                <button 
                  onClick={() => {
                    resetQuiz();
                    handleSetStep('landing');
                  }}
                  className="flex items-center gap-2 text-slate-500 hover:text-brand-600 font-medium transition-all group"
                >
                  <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                  Retour à l'accueil
                </button>
              </div>
              <div className="text-center mb-16">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-sm font-bold uppercase tracking-widest mb-6">
                  <CheckCircle2 className="w-4 h-4" />
                  Analyse Terminée
                </div>
                <h1 className="text-3xl sm:text-5xl font-serif font-medium text-slate-900 mb-2">Ton Rapport d'Orientation</h1>
                <p className="text-xl text-slate-500 font-serif mb-6">{answers.firstName} {answers.lastName}</p>
                {selectedPlan?.id === 'premium' && (
                  <div className="inline-flex flex-col items-center gap-1 px-6 py-3 rounded-2xl bg-slate-100 border border-slate-200 mb-12">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Numéro de transaction</span>
                    <span className="text-sm font-mono font-bold text-slate-600">{transactionId}</span>
                  </div>
                )}
                <div className="flex flex-wrap justify-center gap-3">
                  {report.dominantProfiles.map(profile => (
                    <span key={profile} className="px-4 py-2 bg-brand-600 text-white rounded-full text-sm font-bold shadow-md">
                      {profile}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                  {/* Summary */}
                  <section className="glass-card rounded-3xl p-6 sm:p-8">
                    <h2 className="text-xl sm:text-2xl font-serif font-medium mb-4 flex items-center gap-3">
                      <Sparkles className="w-6 h-6 text-brand-600" />
                      Résumé de ton profil
                    </h2>
                    <p className="text-slate-600 leading-relaxed text-base sm:text-lg">
                      {report.summary}
                    </p>
                  </section>

                  {/* Recommended Fields */}
                  <section className="space-y-6">
                    <h2 className="text-2xl font-serif font-medium flex items-center gap-3">
                      <GraduationCap className="w-6 h-6 text-brand-600" />
                      Branches & Filières recommandées
                    </h2>
                    <div className="grid gap-6">
                      {report.recommendedFields.map((field, i) => (
                        <div key={i} className="bg-white rounded-3xl p-8 border border-slate-200 hover:border-brand-300 transition-all shadow-sm hover:shadow-md">
                          <h3 className="text-xl font-bold text-slate-900 mb-2">{field.name}</h3>
                          <p className="text-slate-600 mb-4">{field.description}</p>
                          <div className="p-4 bg-brand-50 rounded-2xl border border-brand-100">
                            <p className="text-sm text-brand-800 italic">
                              <span className="font-bold not-italic mr-2">Pourquoi ?</span>
                              {field.reasoning}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* Local Opportunities */}
                  <section className="space-y-6">
                    <h2 className="text-2xl font-serif font-medium flex items-center gap-3">
                      <MapPin className="w-6 h-6 text-brand-600" />
                      Branches accessibles en {answers.nationality}
                    </h2>
                    <div className="grid gap-6">
                      {report.localOpportunities.map((opp, i) => (
                        <div key={i} className="bg-white rounded-3xl p-8 border-2 border-brand-100 shadow-sm">
                          <h3 className="text-xl font-bold text-slate-900 mb-2">{opp.field}</h3>
                          <p className="text-slate-600 mb-4">{opp.description}</p>
                          <div className="space-y-4">
                            <div>
                              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Établissements recommandés :</p>
                              <div className="flex flex-wrap gap-2">
                                {opp.institutions.map((inst, j) => (
                                  <span key={j} className="px-3 py-1 bg-slate-100 text-slate-700 rounded-lg text-sm font-medium border border-slate-200">
                                    {inst}
                                  </span>
                                ))}
                              </div>
                            </div>

                            {(selectedPlan?.id === 'premium' || selectedPlan?.id === 'consultation') && (
                              <div className="mt-4 pt-4 border-t border-slate-100 space-y-5">
                                {opp.admissionDetails && (
                                  <div className="bg-brand-50/50 rounded-2xl p-4 border border-brand-100/50">
                                    <div className="flex items-center gap-2 mb-3">
                                      <Target className="w-4 h-4 text-brand-600" />
                                      <p className="text-[10px] font-bold text-brand-600 uppercase tracking-widest">Admission & Concours</p>
                                    </div>
                                    <div className="space-y-3">
                                      {opp.admissionDetails.split('|').map((part, idx) => {
                                        const [label, content] = part.split(':').map(s => s.trim());
                                        if (!content) return <p key={idx} className="text-sm text-slate-700 leading-relaxed">{part}</p>;
                                        return (
                                          <div key={idx} className="flex flex-col gap-1">
                                            <span className="text-[10px] font-bold text-slate-400 uppercase">{label}</span>
                                            <p className="text-sm text-slate-700 leading-relaxed font-medium">{content}</p>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </div>
                                )}

                                {opp.tuitionRange && (
                                  <div className="bg-emerald-50/50 rounded-2xl p-4 border border-emerald-100/50">
                                    <div className="flex items-center gap-2 mb-2">
                                      <Briefcase className="w-4 h-4 text-emerald-600" />
                                      <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">Coût de la scolarité</p>
                                    </div>
                                    <div className="flex flex-col gap-1">
                                      <p className="text-xl font-bold text-emerald-700">
                                        {opp.tuitionRange.includes('FCFA') ? opp.tuitionRange : `${opp.tuitionRange} FCFA`}
                                      </p>
                                      {(() => {
                                        const numbers = opp.tuitionRange.match(/\d+/g)?.map(Number) || [];
                                        if (numbers.length >= 2 && Math.abs(numbers[0] - numbers[1]) > 500000) {
                                          return (
                                            <p className="text-[10px] text-emerald-600/70 italic">
                                              * Note : Cette fourchette est large car les coûts varient selon la spécialité ou le statut (boursier/non-boursier).
                                            </p>
                                          );
                                        }
                                        return null;
                                      })()}
                                    </div>
                                  </div>
                                )}
                                
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                  {opp.prospectusUrl ? (
                                    opp.prospectusUrl.startsWith('http') ? (
                                      <button 
                                        onClick={() => window.open(opp.prospectusUrl, '_blank')}
                                        className="w-full flex items-center justify-center gap-2 py-3 bg-brand-600 text-white rounded-xl text-[10px] font-bold hover:bg-brand-700 transition-all shadow-lg shadow-brand-100"
                                      >
                                        <BookOpen className="w-3.5 h-3.5" />
                                        Prospectus / Flyer
                                      </button>
                                    ) : (
                                      <div className="w-full py-3 bg-slate-50 border border-slate-200 rounded-xl text-[10px] font-bold text-slate-400 flex items-center justify-center gap-2">
                                        <X className="w-3.5 h-3.5" />
                                        Prospectus non disponible
                                      </div>
                                    )
                                  ) : null}

                                  {opp.websiteUrl ? (
                                    opp.websiteUrl.startsWith('http') ? (
                                      <button 
                                        onClick={() => window.open(opp.websiteUrl, '_blank')}
                                        className="w-full flex items-center justify-center gap-2 py-3 bg-slate-900 text-white rounded-xl text-[10px] font-bold hover:bg-slate-800 transition-all"
                                      >
                                        <Globe className="w-3.5 h-3.5" />
                                        Site Officiel
                                      </button>
                                    ) : (
                                      <div className="w-full py-3 bg-slate-50 border border-slate-200 rounded-xl text-[10px] font-bold text-slate-400 flex items-center justify-center gap-2">
                                        <X className="w-3.5 h-3.5" />
                                        Site non disponible
                                      </div>
                                    )
                                  ) : null}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* Compatible Jobs */}
                  <section className="space-y-6">
                    <h2 className="text-2xl font-serif font-medium flex items-center gap-3">
                      <Briefcase className="w-6 h-6 text-brand-600" />
                      Métiers compatibles
                    </h2>
                    <div className="grid sm:grid-cols-2 gap-6">
                      {report.compatibleJobs.map((job, i) => (
                        <div key={i} className="bg-slate-900 text-white rounded-3xl p-8 flex flex-col h-full">
                          <h3 className="text-xl font-bold mb-3">{job.title}</h3>
                          <p className="text-slate-400 text-sm mb-6 leading-relaxed flex-grow">{job.description}</p>
                          
                          <div className="space-y-6">
                            <div>
                              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Compétences clés</p>
                              <div className="flex flex-wrap gap-2">
                                {job.skillsRequired.map(skill => (
                                  <span key={skill} className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 bg-brand-500/20 text-brand-300 border border-brand-500/30 rounded-lg">
                                    {skill}
                                  </span>
                                ))}
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
                              <div>
                                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Évolution</p>
                                <p className="text-xs font-medium text-slate-300">{job.evolution}</p>
                              </div>
                              <div>
                                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Salaire Moyen</p>
                                <p className="text-xs font-bold text-emerald-400">{job.salary}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>

                <div className="space-y-8">
                  {/* Field Advice */}
                  <section className="bg-brand-600 text-white rounded-3xl p-6 sm:p-8 lg:sticky lg:top-24">
                    <h2 className="text-xl font-bold mb-6 flex items-center gap-3">
                      <Sparkles className="w-6 h-6" />
                      Conseils stratégiques
                    </h2>
                    <div className="space-y-6">
                      {report.fieldAdvice.map((item, i) => (
                        <div key={i} className="space-y-3">
                          <div className="flex items-center justify-between">
                            <p className="text-[10px] font-bold text-brand-200 uppercase tracking-widest">{item.field}</p>
                            <span className="px-2 py-0.5 rounded-full bg-white/20 text-[9px] font-bold uppercase tracking-tighter">Coach IA</span>
                          </div>
                          <div className="relative">
                            <div className="absolute -left-2 top-0 bottom-0 w-1 bg-white/30 rounded-full" />
                            <p className="text-sm font-medium leading-relaxed pl-4 italic opacity-90">
                              "{item.advice}"
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <button className="w-full mt-8 bg-white text-brand-600 py-4 rounded-2xl font-bold hover:bg-brand-50 transition-all shadow-lg">
                      Télécharger le rapport complet
                    </button>
                  </section>

                  {/* Resources */}
                  <section className="glass-card rounded-3xl p-8 border border-slate-200/50">
                    <h3 className="font-bold text-slate-900 mb-6 flex items-center gap-2">
                      <BookOpen className="w-5 h-5 text-brand-600" />
                      Ressources utiles
                    </h3>
                    <div className="grid gap-4">
                      {[
                        { title: "Parcoursup : Guide 2026", desc: "Tout comprendre sur la procédure d'admission.", url: "https://www.parcoursup.gouv.fr/" },
                        { title: "Salons de l'étudiant", desc: "Calendrier des prochains événements d'orientation.", url: "https://www.letudiant.fr/salons.html" },
                        { title: "Bourses et aides", desc: "Simulateur et guide des aides financières.", url: "https://www.etudiant.gouv.fr/fr/bourses-et-aides-financieres-153" }
                      ].map((res, i) => (
                        <a key={i} href={res.url} target="_blank" rel="noopener noreferrer" className="group p-4 rounded-2xl bg-slate-50 border border-slate-100 hover:border-brand-200 hover:bg-white transition-all">
                          <div className="flex justify-between items-start mb-1">
                            <h4 className="text-sm font-bold text-slate-900 group-hover:text-brand-600 transition-colors">{res.title}</h4>
                            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-brand-600 group-hover:translate-x-1 transition-all" />
                          </div>
                          <p className="text-xs text-slate-500 leading-relaxed">{res.desc}</p>
                        </a>
                      ))}
                    </div>
                  </section>
                </div>
              </div>

              <div className="mt-20 pt-12 border-t border-slate-200 text-center">
                <button 
                  onClick={() => handleSetStep('landing')}
                  className="text-slate-500 font-medium hover:text-brand-600 transition-all flex items-center gap-2 mx-auto"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Recommencer le test
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Navigation for Mobile */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-t border-slate-200 px-6 py-3 pb-8">
        <div className="flex items-center justify-between max-w-md mx-auto">
          <button 
            onClick={() => handleSetStep('landing')}
            className={cn(
              "flex flex-col items-center gap-1 transition-colors",
              step === 'landing' ? "text-brand-600" : "text-slate-400"
            )}
          >
            <Home className="w-6 h-6" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Accueil</span>
          </button>
          <button 
            onClick={() => {
              handleSetStep('landing');
              setTimeout(() => {
                const el = document.getElementById('how-it-works');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }, 100);
            }}
            className={cn(
              "flex flex-col items-center gap-1 transition-colors",
              step === 'landing' ? "text-brand-600" : "text-slate-400"
            )}
          >
            <HelpCircle className="w-6 h-6" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Aide</span>
          </button>
          <button 
            onClick={() => handleSetStep('jobs')}
            className={cn(
              "flex flex-col items-center gap-1 transition-colors",
              step === 'jobs' ? "text-brand-600" : "text-slate-400"
            )}
          >
            <Briefcase className="w-6 h-6" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Métiers</span>
          </button>
          <button 
            onClick={() => handleSetStep('schools')}
            className={cn(
              "flex flex-col items-center gap-1 transition-colors",
              step === 'schools' ? "text-brand-600" : "text-slate-400"
            )}
          >
            <GraduationCap className="w-6 h-6" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Écoles</span>
          </button>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-12 mt-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-12">
            <div className="col-span-2 space-y-6">
              <div 
                className="flex items-center gap-2 cursor-default select-none"
                onClick={handleLogoClick}
              >
                <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center text-white font-bold">G</div>
                <span className="text-xl font-bold tracking-tight text-slate-900">Griot</span>
              </div>
              <p className="text-slate-500 max-w-sm">
                Une initiative de Coris pour donner à chaque élève une direction claire et réduire les erreurs d'orientation.
              </p>
            </div>
            <div>
              <h4 className="font-bold text-slate-900 mb-4">Plateforme</h4>
              <ul className="space-y-2 text-sm text-slate-500">
                <li><a href="#" onClick={() => handleSetStep('landing')} className="hover:text-brand-600">Test d'orientation</a></li>
                <li><a href="#" onClick={() => handleSetStep('jobs')} className="hover:text-brand-600">Base de métiers</a></li>
                <li><a href="#" onClick={() => handleSetStep('schools')} className="hover:text-brand-600">Écoles partenaires</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-slate-900 mb-4">Légal</h4>
              <ul className="space-y-2 text-sm text-slate-500">
                <li><a href="#" className="hover:text-brand-600">Confidentialité</a></li>
                <li><a href="#" className="hover:text-brand-600">CGU</a></li>
                <li><a href="#" className="hover:text-brand-600">Mentions légales</a></li>
              </ul>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-xs text-slate-400">© 2026 Coris Startup. Tous droits réservés.</p>
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 hover:bg-brand-50 hover:text-brand-600 transition-all cursor-pointer">
                <Compass className="w-4 h-4" />
              </div>
              <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 hover:bg-brand-50 hover:text-brand-600 transition-all cursor-pointer">
                <Target className="w-4 h-4" />
              </div>
            </div>
          </div>
        </div>
      </footer>
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className={`fixed bottom-8 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border ${
              toast.type === 'error' 
                ? 'bg-red-50 border-red-100 text-red-700' 
                : 'bg-emerald-50 border-emerald-100 text-emerald-700'
            }`}
          >
            {toast.type === 'error' ? <AlertTriangle className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
            <span className="text-sm font-medium">{toast.message}</span>
            <button 
              onClick={() => setToast(null)}
              className="ml-2 hover:opacity-70"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<AppContent />} />
        <Route path="/jobs" element={<AppContent />} />
        <Route path="/schools" element={<AppContent />} />
        <Route path="/griot-private-access-2026" element={<AdminDashboard />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
