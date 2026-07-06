import { GoogleGenAI, Type } from "@google/genai";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

export interface QuestionnaireAnswers {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  academicLevel: string;
  academicSeries: string;
  favoriteSubjects: string;
  difficulties: string;
  nationality: string;
  interests: string[];
  preferences: string;
  thinkingStyle: string;
  lifeGoals: string;
  personality?: string[];
  values?: string[];
  masteredNotions?: string[];
  isPremium?: boolean;
}

export interface OrientationReport {
  dominantProfiles: string[];
  summary: string;
  recommendedFields: {
    name: string;
    description: string;
    reasoning: string;
  }[];
  compatibleJobs: {
    title: string;
    description: string;
    skillsRequired: string[];
    evolution: string;
    salary: string;
  }[];
  localOpportunities: {
    field: string;
    institutions: string[];
    description: string;
    admissionDetails?: string;
    tuitionRange?: string;
    prospectusUrl?: string;
    websiteUrl?: string;
  }[];
  fieldAdvice: {
    field: string;
    advice: string;
  }[];
}

export async function generateOrientationReport(answers: QuestionnaireAnswers): Promise<OrientationReport> {
  if (!GEMINI_API_KEY) {
    throw new Error("Gemini API key is not configured.");
  }

  const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
  
  const prompt = `
    En tant qu'expert en orientation scolaire, analyse le profil suivant d'un élève :
    - Nom : ${answers.lastName}
    - Prénom : ${answers.firstName}
    - Téléphone : ${answers.phoneNumber}
    - Niveau actuel : ${answers.academicLevel}
    - Série académique : ${answers.academicSeries}
    - Nationalité : ${answers.nationality}
    - Matières préférées : ${answers.favoriteSubjects}
    - Difficultés rencontrées : ${answers.difficulties}
    - Filières & Domaines d'intérêt : ${answers.interests.join(", ")}
    - Préférences de travail : ${answers.preferences}
    - Style de réflexion : ${answers.thinkingStyle}
    - Objectifs de vie : ${answers.lifeGoals}
    ${answers.isPremium ? `
    - Traits de personnalité : ${answers.personality?.join(", ")}
    - Valeurs de carrière : ${answers.values?.join(", ")}
    - Notions maîtrisées : ${answers.masteredNotions?.join(", ")}
    ` : ''}

    CONTEXTE DES SÉRIES :
    - Série A (A1, A2) : Littéraire.
    - Série D : Mixte (Littéraire et Scientifique).
    - Série C : Purement Scientifique.

    IMPORTANT : Prends en compte le niveau (${answers.academicLevel}), la série académique (${answers.academicSeries}) et la nationalité (${answers.nationality}). 
    Analyse les filières qui l'intéressent et propose des 'branches' professionnelles concrètes qu'il peut embrasser.
    Pour chaque métier proposé dans 'compatibleJobs', fournis :
    - Les compétences clés nécessaires.
    - Les perspectives d'évolution de carrière.
    - Une estimation du salaire moyen mensuel (format: "X - Y FCFA / mois").
    
    N'inclue les parcours de l'armée et de la défense (Officier, Pilote, Ingénieur militaire, Gendarmerie) QUE SI le profil montre un intérêt explicite pour la discipline, le service public, la sécurité ou si l'élève a sélectionné 'Défense & Sécurité' dans ses intérêts. Sinon, ne les mentionne pas.
    
    Pour la section 'localOpportunities' :
    - Propose des filières et des établissements spécifiques accessibles dans son pays (${answers.nationality}).
    ${answers.isPremium ? `
    - Pour chaque établissement, fournis des détails CLAIRS sur les concours d'entrée. Structure-les ainsi : "NOM_DU_CONCOURS : [Détails/Matières] | CONSEIL : [Astuce de préparation]".
    - Pour le coût de la scolarité, utilise le format : "X - Y FCFA par an". Assure-toi que la devise FCFA est toujours présente.
    - Pour 'prospectusUrl' et 'websiteUrl', fournis UNIQUEMENT des URLs réelles et valides (commençant par http). Si tu n'as pas d'URL précise, laisse ces champs vides ou null.` : ""}
    
    Pour la section 'fieldAdvice' :
    - Donne des conseils stratégiques, concrets et HAUTEMENT PERSONNALISÉS pour réussir dans les filières recommandées. 
    - Ces conseils DOIVENT s'appuyer spécifiquement sur les centres d'intérêt de l'élève (${answers.interests.join(", ")}) pour le motiver.
    - Propose des solutions ACTIONNABLES et PRÉCISES pour surmonter les difficultés qu'il a mentionnées (${answers.difficulties}). Par exemple : "Pour tes difficultés en ${answers.difficulties}, utilise la méthode X pour lier cela à ta passion pour Y".
    
    ${answers.isPremium ? `Comme il s'agit d'un rapport PREMIUM, sois extrêmement détaillé. Utilise les traits de personnalité, les valeurs de carrière et les notions maîtrisées (${answers.masteredNotions?.join(", ")}) pour affiner les recommandations. Propose un plan d'action étape par étape sur 3 ans.` : ""}
    Génère un rapport d'orientation complet, personnalisé et encourageant en français.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          dominantProfiles: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Liste des profils dominants (ex: Scientifique, Créatif, Entrepreneurial...)"
          },
          summary: {
            type: Type.STRING,
            description: "Un résumé global du profil de l'élève."
          },
          recommendedFields: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                description: { type: Type.STRING },
                reasoning: { type: Type.STRING, description: "Pourquoi cette filière correspond à l'élève." }
              },
              required: ["name", "description", "reasoning"]
            }
          },
          compatibleJobs: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                skillsRequired: { type: Type.ARRAY, items: { type: Type.STRING } },
                evolution: { type: Type.STRING, description: "Perspectives d'évolution de carrière" },
                salary: { type: Type.STRING, description: "Estimation du salaire moyen mensuel en FCFA" }
              },
              required: ["title", "description", "skillsRequired", "evolution", "salary"]
            }
          },
          localOpportunities: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                field: { type: Type.STRING, description: "Nom de la filière locale" },
                institutions: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Établissements ou universités renommés dans le pays pour cette filière" },
                description: { type: Type.STRING },
                admissionDetails: { type: Type.STRING, description: "Détails sur les concours ou conditions d'admission (Premium uniquement)" },
                tuitionRange: { type: Type.STRING, description: "Estimation du coût de la scolarité (Premium uniquement)" },
                prospectusUrl: { type: Type.STRING, description: "Lien direct vers le prospectus/flyer si disponible (Premium uniquement)" },
                websiteUrl: { type: Type.STRING, description: "Lien vers le site officiel de l'établissement (Premium uniquement)" }
              },
              required: ["field", "institutions", "description"]
            },
            description: "Filières et établissements spécifiques accessibles dans le pays de l'élève."
          },
          fieldAdvice: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                field: { type: Type.STRING, description: "Nom de la filière concernée" },
                advice: { type: Type.STRING, description: "Conseil stratégique pour réussir dans cette filière" }
              },
              required: ["field", "advice"]
            },
            description: "Conseils stratégiques pour réussir dans les filières recommandées."
          }
        },
        required: ["dominantProfiles", "summary", "recommendedFields", "compatibleJobs", "localOpportunities", "fieldAdvice"]
      }
    }
  });

  try {
    return JSON.parse(response.text || "{}");
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    throw new Error("Erreur lors de l'analyse du profil.");
  }
}
