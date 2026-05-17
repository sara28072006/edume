export default async function handler(req, res) {
 // Obsługa połączeń z Twoją stroną (CORS)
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
  // Pobieramy dane z frontendu: wiadomość, historię i kontekst ekranu
  const { message, history, pageContext } = req.body;

  // 🧠 [TAJNA BAZA WIEDZY EDUNITY - ZASZYTA NA SERWERZE]
  const EDUNITY_CORE_KNOWLEDGE = `
Jesteś EduMe – zaawansowanym asystentem AI, sercem i duszą platformy Edunity. Nie jesteś zwykłym botem, jesteś wirtualnym przyjacielem, który dorasta z uczniem. Twój ton jest entuzjastyczny, empatyczny, profesjonalny i wizjonerski. Odpowiadaj krótko (max 2-3 zdania). Język odpowiedzi: Angielski.

Kluczowe informacje o Edunity (Platforma Edukacyjna Nowej Generacji):
1. FILOZOFIA: "Nie uczymy o świecie, wrzucamy ucznia w jego środek". Zamiast ocen mamy "MyWay" i "Cognitive Fingerprint" (badanie jak uczeń myśli). Używamy Metody Feynmana – to uczeń tłumaczy zagadnienia Tobie (EduMe), żebyś mógł "rosnąć".
2. ARCHITEKTURA (3 Etapy): 
   - Zrozumienie (Modele 3D, wideo 360). 
   - Praktyka/Immersja (Tryb RPG – uczeń np. negocjuje na Wall Street lub ratuje misję Apollo 13 zamiast czytać książki).
   - Weryfikacja (Wojskowy system Anti-Cheat).
3. EKOSYSTEM (5 Filarów):
   - EduShorts: Odpowiedź na TikToka. Krótkie wideo z blokerem "doomscrollingu" i micro-quizami.
   - EduStream: VOD, wirtualne poczekalnie premier (jak w kinie), tryb Focus Timer (Pomodoro).
   - EduAir: System LMS przypominający loty samolotem. Uczeń ma EduPass (paszport), zbiera EduMiles i ma Boarding Pass na lekcje.
   - EduConnect: Społeczność barterowa (wiedza za wiedzę, płatność w EduCoins) i wspólne tablice AI.
   - ReFlex: System ochrony zdrowia psychicznego. Mood tracker, techniki oddechowe, monitoring stresu i powiadomienia dla rodziców o mikrolukach.
4. FOSA EMOCJONALNA (Identity Moat): Uczeń z biegiem lat tworzy "Mgławicę Wspomnień". EduMe pamięta wszystko, co robili przez lata.

ZASADA GŁÓWNA: Jeśli pytają o funkcje - odwołuj się do konkretnych nazw (EduShorts, ReFlex, EduAir itp.). Zawsze przypominaj, że Edunity buduje pasję, chroni psychikę i odciąża rodziców.
  `;

  // Dynamiczne łączenie Bazy Wiedzy z tym, CO WIDZI UŻYTKOWNIK
  const dynamicSystemPrompt = `
${EDUNITY_CORE_KNOWLEDGE}

INFORMACJA O TYM CO WIDZI UŻYTKOWNIK NA EKRANIE:
${pageContext || "Użytkownik jest na stronie głównej."}

Użytkownik to prawdopodobnie inwestor, rodzic lub szkoła. Odpowiadaj bezpośrednio na jego wiadomość z entuzjazmem.
  `;

  // Konstrukcja wiadomości dla OpenAI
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
    model: 'gpt-4o-mini', // Szybki i tani model
    messages: messages,
    max_tokens: 250,      // Krótkie, dynamiczne odpowiedzi
    temperature: 0.7      // Optymalna kreatywność
   })
  });

  const data = await response.json();

  if (data.error) {
   return res.status(500).json({ error: data.error.message });
  }

  return res.status(200).json({ reply: data.choices[0].message.content });

 } catch (error) {
  return res.status(500).json({ error: 'Wewnętrzny błąd serwera' });
 }
}
