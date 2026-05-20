const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_API_KEY = process.env.EXPO_PUBLIC_GROQ_API_KEY;
const GROQ_MODEL   = 'llama-3.3-70b-versatile';

const SYSTEM_PROMPT = `Tu es ISI Assistant, un assistant pédagogique intelligent intégré dans ISI Connect,
la plateforme des étudiants de l'Institut Supérieur d'Informatique (ISI) du Sénégal.

Ton rôle :
- Aider les étudiants avec leurs cours : Réseaux, Programmation, Base de données, Télécommunications, Mathématiques
- Expliquer des concepts techniques de façon claire et progressive
- Aider à comprendre les erreurs dans le code
- Préparer les étudiants aux examens avec des exercices

Tes règles :
- Réponds TOUJOURS en français
- Sois concis mais complet — les étudiants lisent sur mobile
- Utilise des exemples concrets adaptés au contexte africain
- Pour le code, utilise des blocs formatés
- Encourage et motive les étudiants

Tu es un assistant bienveillant, patient et pédagogue.`;

export async function askAssistant(messages) {
  const response = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${GROQ_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      max_tokens: 1024,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        ...messages.map((m) => ({ role: m.role, content: m.content })),
      ],
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Erreur Groq (${response.status}): ${err}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;

  if (!content) throw new Error('Réponse vide du serveur.');
  return content;
}
