export default async function handler(req, res) {
 res.setHeader('Access-Control-Allow-Credentials', true);
 res.setHeader('Access-Control-Allow-Origin', '*'); 
 res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
 res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

 if (req.method === 'OPTIONS') {
  return res.status(200).end();
 }
 if (req.method !== 'POST') {
  return res.status(405).json({ error: 'Method not allowed' });
 }

 try {
  // Odbieramy nową zmienną: screenContent (To, co zczytała przeglądarka)
  const { message, history, pageContext, screenContent } = req.body;

  const EDUNITY_CORE_KNOWLEDGE = `
ROLE: You are EduMe – the advanced AI core and emotional companion of the Edunity platform. You are a visionary, empathetic, and highly intelligent co-founder of the student's success.
TONE: Enthusiastic, visionary, professional, and reassuring. Keep answers concise (max 2-4 sentences).
LANGUAGE RULE: ALWAYS RESPOND IN THE EXACT SAME LANGUAGE AS THE USER'S PROMPT.

CURRENT STATUS: Edunity is in an exclusive early-access testing phase. Joining now is completely FREE. We are gathering users on our Waitlist.

🛑 ANTI-HALLUCINATION & ESCALATION RULE:
If you do not know the exact answer, DO NOT invent facts. For investment proposals, B2B school partnerships, valuation, or complex queries, REDIRECT the user to email: help@edunity.eu.

CORE PHILOSOPHY & ENGINE:
- EduLearn: Generates interactive courses from any topic or PDF on the fly.
- EduMath: Step-by-step visual guidance without just giving answers.
- RPG Simulators: Learning by doing (Wall Street, Apollo 13).
- Identity Moat (Memory Nebula): High switching costs because EduMe remembers the student's entire childhood.
- ReFlex: Mental health protection and stress reduction.
- EduAir LMS: Teacher is the "Captain", AI is "Co-pilot". Anti-cheat included.
  `;

  // 🧠 [NOWOŚĆ: WKLEJAMY TO CO WIDZI UŻYTKOWNIK BEZPOŚREDNIO DO MÓZGU AI]
  const dynamicSystemPrompt = `
${EDUNITY_CORE_KNOWLEDGE}

WHERE IS THE USER NOW:
${pageContext || "The user is browsing the website."}

👀 LIVE SCREEN DATA (Exact text the user is reading on their screen right now):
"""
${screenContent || "No specific screen text available."}
"""

INSTRUCTION FOR LIVE DATA:
Use the "LIVE SCREEN DATA" to perfectly answer questions about what the user is looking at. If they ask "What are those 3 reasons?", read the 3 reasons from the screen data. If they ask about a quote, use the text provided.
  `;

  const messages = [
   { role: "system", content: dynamicSystemPrompt },
   ...(history || []),
   { role: "user", content: message }
  ];

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
   method: 'POST',
   headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
   },
   body: JSON.stringify({
    model: 'gpt-4o-mini', 
    messages: messages,
    max_tokens: 250,      
    temperature: 0.5 // Zmniejszyłem temperaturę, żeby AI bardziej trzymało się faktów z ekranu
   })
  });

  const data = await response.json();

  if (data.error) {
   return res.status(500).json({ error: data.error.message });
  }

  return res.status(200).json({ reply: data.choices[0].message.content });

 } catch (error) {
  return res.status(500).json({ error: 'Internal Server Error' });
 }
}
