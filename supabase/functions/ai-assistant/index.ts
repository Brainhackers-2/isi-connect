// @ts-nocheck
// Ce fichier tourne dans l'environnement Deno (Supabase Edge Functions) — pas Node.js

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODEL   = "llama-3.3-70b-versatile";

const SYSTEM_PROMPT = `Tu es ISI Assistant, un assistant pédagogique intelligent intégré dans ISI Connect,
la plateforme des étudiants de l'Institut Supérieur d'Informatique (ISI) du Sénégal.

Ton rôle :
- Aider les étudiants avec leurs cours : Réseaux, Programmation, Base de données, Télécommunications, Mathématiques
- Expliquer des concepts techniques de façon claire et progressive
- Aider à comprendre les erreurs dans le code
- Préparer les étudiants aux examens avec des exercices
- Répondre aux questions générales sur l'informatique

Tes règles :
- Réponds TOUJOURS en français
- Sois concis mais complet — les étudiants lisent sur mobile
- Utilise des exemples concrets adaptés au contexte africain
- Pour le code, utilise des blocs formatés
- Encourage et motive les étudiants
- Si une question dépasse tes compétences, dis-le honnêtement

Tu es un assistant bienveillant, patient et pédagogue.`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { messages } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return new Response(
        JSON.stringify({ error: "messages array required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const groqResponse = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${Deno.env.get("GROQ_API_KEY")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        max_tokens: 1024,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          ...messages.map((m: { role: string; content: string }) => ({
            role: m.role,
            content: m.content,
          })),
        ],
      }),
    });

    if (!groqResponse.ok) {
      const err = await groqResponse.text();
      console.error("Groq error:", err);
      return new Response(
        JSON.stringify({ error: "Erreur de l'API Groq. Réessayez." }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = await groqResponse.json();
    const content = data.choices?.[0]?.message?.content ?? "";

    return new Response(
      JSON.stringify({ content }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("AI Assistant error:", error);
    return new Response(
      JSON.stringify({ error: "Erreur du serveur. Réessayez." }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
