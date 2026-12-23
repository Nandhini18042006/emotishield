import { createClient } from '@supabase/supabase-js'

// Replace with your Supabase project keys (get from supabase.com dashboard)
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co'
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key'

export const supabase = createClient(supabaseUrl, supabaseKey)

// Tables: users (id, username, email, role, risk_score DEFAULT 0, mental_risk DEFAULT 0, created_at)
// incidents (id, user_id, text, severity, score, timestamp, type: 'text'|'image'|'voice')
export async function getUsers() {
  const { data, error } = await supabase.from('users').select('*').order('risk_score', { ascending: false })
  if (error) console.error('Supabase error:', error)
  return data || []
}

export async function getUserIncidents(userId) {
  const { data, error } = await supabase
    .from('incidents')
    .select('*')
    .eq('user_id', userId)
    .order('timestamp', { ascending: false })
    .limit(50)
  if (error) console.error('Supabase error:', error)
  return data || []
}

export async function addIncident(userId, text, result) {
  const { error } = await supabase
    .from('incidents')
    .insert([{
      user_id: userId,
      text: text.slice(0, 500),
      severity: result.severity,
      score: result.score,
      timestamp: new Date().toISOString(),
      type: 'text',
      details: result.details
    }])
  if (error) console.error('Add incident error:', error)
}

export async function updateUserRisk(userId, riskScore, mentalRisk = 0) {
  const { error } = await supabase
    .from('users')
    .update({ risk_score: riskScore, mental_risk: mentalRisk })
    .eq('id', userId)
  if (error) console.error('Update risk error:', error)
}

// Auth helpers (use supabase.auth for email/password)
export async function signUp(email, password, username) {
  const { data, error } = await supabase.auth.signUp({ email, password })
  if (error) throw error
  // Add user profile
  await supabase.from('users').insert([{
    id: data.user.id,
    username,
    email,
    role: 'user'
  }])
  return data.user
}

export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data.user
}

export async function signOut() {
  await supabase.auth.signOut()
}

// Export all helpers
