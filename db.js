const SUPABASE_URL = "https://iqrpthxlinlcgibwpbds.supabase.co";
const SUPABASE_KEY = "sb_publishable_JbuBCuh01sxZyBEL5KFgjw_Jbg45-xj";

async function sb(path, options = {}) {
    const response = await fetch(SUPABASE_URL + "/rest/v1/" + path, {
        ...options,
        headers: {
            "apikey": SUPABASE_KEY,
            "Content-Type": "application/json",
            ...(options.headers || {})
        }
    });

    if (!response.ok) {
        throw new Error(await response.text() || response.status);
    }

    if (response.status === 204) {
        return null;
    }

    const text = await response.text();
    return text ? JSON.parse(text) : null;
}