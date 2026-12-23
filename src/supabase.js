import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase credentials not found. Using local plant data.')
}

export const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null

export async function fetchPlants() {
  if (!supabase) {
    // Fallback to local data
    const { default: localPlants } = await import('./data/plants.json')
    return localPlants
  }

  const { data, error } = await supabase
    .from('plants')
    .select('*')
    .order('common_name')

  if (error) {
    console.error('Failed to fetch plants:', error)
    const { default: localPlants } = await import('./data/plants.json')
    return localPlants
  }

  return data || []
}