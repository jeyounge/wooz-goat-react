
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

// Load env vars
const envPath = path.resolve(__dirname, '.env');
const envConfig = dotenv.parse(fs.readFileSync(envPath));

const supabase = createClient(envConfig.VITE_SUPABASE_URL, envConfig.VITE_SUPABASE_ANON_KEY);

async function inspectPlayers() {
  const { data: players, error } = await supabase
    .from('players')
    .select('*')
    .limit(10);

  if (error) {
    console.error('Error:', error);
    return;
  }

  console.log('--- Player Data Inspection ---');
  players.forEach(p => {
    console.log(`\nName: ${p.name}`);
    console.log(`Active: ${p.is_active}`);
    console.log(`Image URL: ${p.image_url}`);
    console.log(`Stats:`, JSON.stringify(p.stats, null, 2));
  });
}

inspectPlayers();
