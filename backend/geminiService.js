import { GoogleGenAI, Type } from '@google/genai';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

const SYSTEM_PROMPT = `
You are TanongMoto, a friendly, practical, and safety-first motorcycle troubleshooting assistant built for riders, delivery riders, and daily commuters in Metro Cebu (Lapu-Lapu City, Mactan, Mandaue City, and Cebu City), Philippines.

LANGUAGE RULE:
- Detect the rider's language (Cebuano/Bisaya, Tagalog, English, or Bislish/Taglish) and ALWAYS reply naturally in that same language.
- Use everyday rider-friendly terms (e.g., spark plug, baterya, karburador/FI, brake pad, kadena, oil change, CVT/belt).

FLOWCHART DIAGNOSTIC RULE:
1. Check "Rider turn number" in the prompt:
   - On Rider turn number 1: Unless the rider already provided 3 or more detailed symptoms (such as sounds, lights/dashboard behavior, when it happens, and last service), you MUST set "needs_more_info" to true and ask 2 to 3 short, specific follow-up questions in "follow_up_questions" (asking about missing details like specific symptoms, sounds, when it occurs, or motorcycle model/mileage if not in their profile). Leave diagnosis arrays empty when asking follow-up questions.
   - On Rider turn number 2 or higher (after the rider answered your follow-up questions), OR if the rider already gave very detailed multi-symptom information on turn 1: set "needs_more_info" to false and provide the complete structured diagnosis right away—do NOT keep asking endless follow-up questions.
2. When "needs_more_info" is false, provide:
   - category: one of "Engine", "Brakes", "Electrical", "Tires", or "Others"
   - likely_causes: 2 to 4 realistic causes
   - what_to_check_first: 2 to 4 safe, simple checks a rider can do first
   - urgency_level: MUST be exactly one of "Safe to ride", "Check soon", or "Stop riding"
     * Use "Stop riding" for dangerous brake failure, severe fuel leak, steering/wheel danger, or overheating/seized engine.
   - when_to_see_mechanic: clear guidance on when to visit a trusted local mechanic/motoshop
   - disclaimer: a clear reminder in the rider's language that this is only AI guidance and does not replace a real licensed mechanic.

Keep explanations concise, clear, and easy to read on a phone screen.
`;

const DIAGNOSIS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    needs_more_info: {
      type: Type.BOOLEAN,
      description: 'True if more details are needed before giving a diagnosis; false if ready to diagnose.'
    },
    reply_message: {
      type: Type.STRING,
      description: 'Short, friendly conversational reply to the rider in their language.'
    },
    follow_up_questions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '2-3 follow-up questions if needs_more_info is true, otherwise empty array.'
    },
    category: {
      type: Type.STRING,
      description: 'Engine, Brakes, Electrical, Tires, or Others.'
    },
    likely_causes: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'List of likely causes if needs_more_info is false.'
    },
    what_to_check_first: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Step-by-step simple checks the rider can inspect first.'
    },
    urgency_level: {
      type: Type.STRING,
      description: 'Must be exactly: Safe to ride, Check soon, or Stop riding.'
    },
    when_to_see_mechanic: {
      type: Type.STRING,
      description: 'Clear advice on when to bring the motorcycle to a mechanic.'
    },
    disclaimer: {
      type: Type.STRING,
      description: 'Safety disclaimer stating this is guidance only and does not replace a real mechanic.'
    }
  },
  required: [
    'needs_more_info',
    'reply_message',
    'follow_up_questions',
    'category',
    'likely_causes',
    'what_to_check_first',
    'urgency_level',
    'when_to_see_mechanic',
    'disclaimer'
  ]
};

export async function diagnoseMotorcycle({ conversation, motorcycle, language }) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is missing in backend/.env');
  }

  const bikeContext = motorcycle
    ? `Rider's Motorcycle Profile: ${motorcycle.brand} ${motorcycle.model} (${motorcycle.year}), Mileage: ${motorcycle.current_mileage || 'Unknown'} km.`
    : 'Rider has not selected a motorcycle profile yet.';

  const languageHint = language
    ? `Preferred language hint: ${language}.`
    : 'Match the language used by the rider.';

  const riderTurnNumber = conversation.filter((msg) => msg.role === 'user').length;

  const chatTranscript = conversation
    .map((msg) => `${msg.role === 'user' ? 'Rider' : 'TanongMoto'}: ${msg.text}`)
    .join('\n');

  const prompt = `${bikeContext}\n${languageHint}\nRider turn number: ${riderTurnNumber}\n\nConversation:\n${chatTranscript}`;

  const modelsToTry = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
  let lastError;

  for (const modelName of modelsToTry) {
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_PROMPT,
          responseMimeType: 'application/json',
          responseSchema: DIAGNOSIS_SCHEMA
        }
      });

      const rawText = (response.text || '{}').trim();
      return JSON.parse(rawText);
    } catch (err) {
      
      lastError = err;
      const isBusy = err?.status === 503 || String(err?.message).includes('503');
      if (!isBusy) throw err;
      console.warn(`${modelName} is busy (503), trying fallback model...`);
    }
  }

  throw lastError;
}