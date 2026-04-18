/* =============================================================
   Supabase Service Layer
   Wraps Supabase client for the DevEnglish app.
   Provides in-memory cache + async persistence to PostgreSQL.
   ============================================================= */

// ────────────────────────────── Config ──────────────────────────────

const SUPABASE_URL = 'https://ujhznujcvejnuncngxeu.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_Ar681cdU2HcJnKTQ40vSWg_J2hpLrSj';

// ────────────────────────────── State ──────────────────────────────

const dataCache = {};
let supabaseReady = false;
let _supabase = null;

// ────────────────────────────── Helpers ──────────────────────────────

/** Read raw value from localStorage (internal helper) */
function loadFromStorageRaw(key) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    } catch {
        return null;
    }
}

/** Get or create the Supabase client singleton */
function getSupabaseClient() {
    if (_supabase) return _supabase;
    if (typeof window !== 'undefined' && window.supabase) {
        _supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    }
    return _supabase;
}

// ────────────────────────────── CRUD ──────────────────────────────

/** Load a single key from app_data table */
async function supabaseLoad(key, fallback) {
    const client = getSupabaseClient();
    if (!client) return fallback;
    try {
        const { data, error } = await client
            .from('app_data')
            .select('value')
            .eq('key', key)
            .single();
        if (error || !data) return fallback;
        return data.value !== null ? data.value : fallback;
    } catch {
        return fallback;
    }
}

/** Upsert a single key into app_data table (fire-and-forget) */
async function supabaseSave(key, value) {
    const client = getSupabaseClient();
    if (!client) return;
    try {
        await client
            .from('app_data')
            .upsert({ key, value: value !== undefined ? value : null }, { onConflict: 'key' });
    } catch {
        // Silent fail - localStorage is the fallback
    }
}

/** Remove a key (set value to null) */
async function supabaseRemove(key) {
    return supabaseSave(key, null);
}

/** Load all rows from app_data in a single query */
async function supabaseLoadAll() {
    const client = getSupabaseClient();
    if (!client) return null;
    try {
        const { data, error } = await client
            .from('app_data')
            .select('key, value');
        if (error || !data) return null;
        const result = {};
        data.forEach(row => { result[row.key] = row.value; });
        return result;
    } catch {
        return null;
    }
}

// ────────────────────────────── Init ──────────────────────────────

/** Startup: hydrate cache from Supabase, auto-migrate localStorage on first run */
async function initSupabaseData() {
    const client = getSupabaseClient();
    if (!client) {
        console.warn('[Supabase] Client not available, using localStorage only');
        return;
    }

    try {
        const allData = await supabaseLoadAll();

        if (!allData) {
            console.warn('[Supabase] Could not load data, using localStorage only');
            return;
        }

        // Check if Supabase has real data (non-default)
        const hasSupabaseData = Object.keys(allData).length > 0
            && allData['english_progress']
            && allData['english_progress'].completedLessons
            && allData['english_progress'].completedLessons.length > 0;

        // Check if localStorage has data worth migrating
        const localProgress = loadFromStorageRaw('english_progress');
        const hasLocalData = localProgress
            && localProgress.completedLessons
            && localProgress.completedLessons.length > 0;

        if (hasSupabaseData) {
            // Supabase has real data - hydrate cache + sync to localStorage
            Object.keys(allData).forEach(key => {
                // For vocabulary: merge learned status - never overwrite local learned=true with remote learned=false
                if (key === 'english_vocabulary' && Array.isArray(allData[key])) {
                    const localVocab = loadFromStorageRaw(key);
                    if (localVocab && Array.isArray(localVocab)) {
                        const merged = allData[key].map(remoteWord => {
                            const local = localVocab.find(lw => lw.word === remoteWord.word);
                            return (local && local.learned && !remoteWord.learned)
                                ? { ...remoteWord, learned: true }
                                : remoteWord;
                        });
                        dataCache[key] = merged;
                        localStorage.setItem(key, JSON.stringify(merged));
                        return;
                    }
                }
                dataCache[key] = allData[key];
                if (allData[key] !== null) {
                    localStorage.setItem(key, JSON.stringify(allData[key]));
                }
            });
            console.log('[Supabase] Cache hydrated from Supabase');
        } else if (hasLocalData) {
            // First run migration: push localStorage data to Supabase
            console.log('[Supabase] Migrating localStorage data to Supabase...');
            const keysToMigrate = [
                'english_progress',
                'english_vocabulary',
                'english_daily_log',
                'english_lesson_state',
                'english_score',
                'english_srs'
            ];

            for (const key of keysToMigrate) {
                const localValue = loadFromStorageRaw(key);
                if (localValue !== null) {
                    dataCache[key] = localValue;
                    await supabaseSave(key, localValue);
                }
            }
            console.log('[Supabase] Migration complete');
        } else {
            // Both empty - hydrate cache with whatever Supabase has (defaults)
            Object.keys(allData).forEach(key => {
                dataCache[key] = allData[key];
            });
            console.log('[Supabase] Cache hydrated (fresh start)');
        }

        supabaseReady = true;
        console.log('[Supabase] Ready');
    } catch (err) {
        console.warn('[Supabase] Init failed, using localStorage only:', err.message);
    }
}
