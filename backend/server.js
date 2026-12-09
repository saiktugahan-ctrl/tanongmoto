import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { supabase, createUserSupabaseClient } from './supabaseClient.js';
import { diagnoseMotorcycle } from './geminiService.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: process.env.FRONTEND_URL || '*'
}));
app.use(express.json());

// ==========================================
// AUTH MIDDLEWARE (Protects rider-only routes)
// ==========================================
async function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Please log in first.' });
  }

  const token = authHeader.split(' ')[1];
  const { data, error } = await supabase.auth.getUser(token);

  if (error || !data?.user) {
    return res.status(401).json({ error: 'Invalid or expired session. Please log in again.' });
  }

  req.user = data.user;
  req.supabase = createUserSupabaseClient(token);
  next();
}

// ==========================================
// HEALTH & TEST ROUTES
// ==========================================
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', app: 'TanongMoto Backend API', message: 'Server is running smoothly!' });
});

app.get('/api/db-test', async (req, res) => {
  try {
    const { error } = await supabase.from('motorcycles').select('id').limit(1);
    if (error) return res.status(500).json({ status: 'error', details: error.message });
    res.json({
      status: 'ok',
      database: 'Connected to Supabase!',
      tablesReady: ['profiles', 'motorcycles', 'chat_history', 'maintenance_logs']
    });
  } catch (err) {
    res.status(500).json({ status: 'error', details: err.message });
  }
});

app.get('/api/ai-test', async (req, res) => {
  try {
    const sampleDiagnosis = await diagnoseMotorcycle({
      language: 'Cebuano',
      motorcycle: { brand: 'Honda', model: 'Click 125i', year: 2022, current_mileage: 15000 },
      conversation: [
        {
          role: 'user',
          text: 'Lisod kaayo paandaron akong motor kada buntag, naay clicking sound inig pindot sa starter ug hinay ang suga.'
        }
      ]
    });
    res.json({ status: 'ok', ai: 'Gemini connected!', sampleDiagnosis });
  } catch (err) {
    res.status(500).json({ status: 'error', message: 'Gemini test failed', details: err.message });
  }
});

// ==========================================
// 1. AUTHENTICATION ROUTES (Sign Up / Log In)
// ==========================================
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { email, password, full_name } = req.body;
    const cleanName = (full_name || '').trim();
    const nameParts = cleanName.split(/\s+/).filter(Boolean);

    if (nameParts.length < 2 || nameParts[0].length < 2 || nameParts[nameParts.length - 1].length < 2) {
      return res.status(400).json({ error: 'Please enter your full name (First Name and Last Name).' });
    }

    if (!email || !password || password.length < 6) {
      return res.status(400).json({ error: 'Valid email and password (min 6 characters) are required.' });
    }

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { full_name: cleanName } }
    });

    if (error) return res.status(400).json({ error: error.message });

    res.status(201).json({
      message: 'Account created successfully!',
      user: data.user,
      session: data.session
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password
    });

    if (error) return res.status(401).json({ error: error.message });

    res.json({
      message: 'Logged in successfully!',
      user: data.user,
      session: data.session
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// 2. MOTORCYCLE PROFILE ROUTES
// ==========================================
app.get('/api/motorcycles', requireAuth, async (req, res) => {
  const { data, error } = await req.supabase
    .from('motorcycles')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.json({ motorcycles: data });
});

app.post('/api/motorcycles', requireAuth, async (req, res) => {
  const { brand, model, year, current_mileage } = req.body;
  if (!brand || !model || !year) {
    return res.status(400).json({ error: 'Brand, model, and year are required.' });
  }

  const { data, error } = await req.supabase
    .from('motorcycles')
    .insert([{
      user_id: req.user.id,
      brand: brand.trim(),
      model: model.trim(),
      year: Number(year),
      current_mileage: Number(current_mileage) || 0
    }])
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json({ motorcycle: data });
});

app.delete('/api/motorcycles/:id', requireAuth, async (req, res) => {
  const { error } = await req.supabase
    .from('motorcycles')
    .delete()
    .eq('id', req.params.id);

  if (error) return res.status(500).json({ error: error.message });
  res.json({ message: 'Motorcycle deleted.' });
});

// ==========================================
// 3. AI CHAT DIAGNOSIS ROUTE (Gemini)
// ==========================================
app.post('/api/diagnose', requireAuth, async (req, res) => {
  try {
    const { conversation, motorcycle, language } = req.body;
    if (!Array.isArray(conversation) || conversation.length === 0) {
      return res.status(400).json({ error: 'Please describe your motorcycle problem.' });
    }

    const latestMessage = conversation[conversation.length - 1]?.text?.trim();
    if (!latestMessage) {
      return res.status(400).json({ error: 'Message cannot be empty.' });
    }

    const result = await diagnoseMotorcycle({ conversation, motorcycle, language });
    res.json({ diagnosis: result });
  } catch (err) {
    console.error('Gemini error:', err);
    res.status(500).json({ error: 'AI diagnosis failed. Please try again.', details: err.message });
  }
});

// ==========================================
// 4. CHAT HISTORY ROUTES
// ==========================================
app.get('/api/chat-history', requireAuth, async (req, res) => {
  const { data, error } = await req.supabase
    .from('chat_history')
    .select('*, motorcycles(brand, model, year)')
    .order('created_at', { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.json({ history: data });
});

app.post('/api/chat-history', requireAuth, async (req, res) => {
  const { motorcycle_id, language, problem_description, diagnosis } = req.body;
  if (!problem_description || !diagnosis) {
    return res.status(400).json({ error: 'Problem description and diagnosis are required.' });
  }

  const { data, error } = await req.supabase
    .from('chat_history')
    .insert([{
      user_id: req.user.id,
      motorcycle_id: motorcycle_id || null,
      language: language || 'Cebuano',
      problem_description,
      category: diagnosis.category || 'Others',
      urgency_level: diagnosis.urgency_level || 'Check soon',
      diagnosis_json: diagnosis
    }])
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json({ record: data });
});

app.delete('/api/chat-history/:id', requireAuth, async (req, res) => {
  const { error } = await req.supabase
    .from('chat_history')
    .delete()
    .eq('id', req.params.id);

  if (error) return res.status(500).json({ error: error.message });
  res.json({ message: 'Chat history deleted.' });
});

// ==========================================
// 5. MAINTENANCE LOGBOOK ROUTES
// ==========================================
app.get('/api/maintenance', requireAuth, async (req, res) => {
  const { data, error } = await req.supabase
    .from('maintenance_logs')
    .select('*, motorcycles(brand, model, year)')
    .order('service_date', { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.json({ logs: data });
});

app.post('/api/maintenance', requireAuth, async (req, res) => {
  const { motorcycle_id, service_type, service_date, mileage_at_service, next_due_date, next_due_mileage, notes } = req.body;
  if (!service_type) {
    return res.status(400).json({ error: 'Service type is required (e.g., Oil Change).' });
  }

  const { data, error } = await req.supabase
    .from('maintenance_logs')
    .insert([{
      user_id: req.user.id,
      motorcycle_id: motorcycle_id || null,
      service_type: service_type.trim(),
      service_date: service_date || new Date().toISOString().split('T')[0],
      mileage_at_service: mileage_at_service ? Number(mileage_at_service) : null,
      next_due_date: next_due_date || null,
      next_due_mileage: next_due_mileage ? Number(next_due_mileage) : null,
      notes: notes || ''
    }])
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json({ log: data });
});

app.put('/api/maintenance/:id', requireAuth, async (req, res) => {
  const { service_type, service_date, mileage_at_service, next_due_date, next_due_mileage, notes } = req.body;
  const { data, error } = await req.supabase
    .from('maintenance_logs')
    .update({
      service_type,
      service_date,
      mileage_at_service: mileage_at_service ? Number(mileage_at_service) : null,
      next_due_date: next_due_date || null,
      next_due_mileage: next_due_mileage ? Number(next_due_mileage) : null,
      notes: notes || ''
    })
    .eq('id', req.params.id)
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json({ log: data });
});

app.delete('/api/maintenance/:id', requireAuth, async (req, res) => {
  const { error } = await req.supabase
    .from('maintenance_logs')
    .delete()
    .eq('id', req.params.id);

  if (error) return res.status(500).json({ error: error.message });
  res.json({ message: 'Maintenance log deleted.' });
});

app.listen(PORT, () => {
  console.log(`TanongMoto backend running at http://localhost:${PORT}`);
});