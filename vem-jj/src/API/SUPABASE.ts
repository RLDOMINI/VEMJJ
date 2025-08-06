import 'react-native-url-polyfill/auto'
import { createClient } from '@supabase/supabase-js'

// Carregar variáveis de ambiente (ajustado para Vite/React)
const supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL || 'https://uwsppmpjpzvrhcytburk.supabase.co'
const supabaseKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV3c3BwbXBqcHp2cmhjeXRidXJrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDU0OTkzNzYsImV4cCI6MjA2MTA3NTM3Nn0.B2UpqyC0Tpsq7_r42NKcTSw4j4MOm2TjsENTanXOJMA'

export const supabase = createClient(supabaseUrl, supabaseKey)

// Função de teste de conexão
export async function testarConexaoSupabase() {
  const { data, error } = await supabase.from('pg_tables').select('*').limit(1)
  if (error) {
    console.error('Erro ao conectar ao Supabase:', error)
    return false
  }
  console.log('Conexão com Supabase bem-sucedida!', data)
  return true
}