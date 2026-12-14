
// ============================================
// CONNEXION A SUPABASE
// ============================================

const SUPABASE_URL = "https://haejofmaerirgqaabjbb.supabase.co";

const SUPABASE_KEY = "sb_publishable_jFVEOQCaCVTrXEqZwA4CMQ_n_ZCBOTT";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// Accessible depuis les autres fichiers JavaScript
window.supabaseClient = supabaseClient;

console.log("Connexion à Supabase initialisée !");
