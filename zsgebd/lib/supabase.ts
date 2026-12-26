import { createClient } from "@supabase/supabase-js";

// Publishable values: safe in public code. Never put an sb_secret_ key here.
const url = "https://nrastndxtjtpinffzizv.supabase.co";
const key = "sb_publishable_lCuPAYWZfG1TyQJa0jpguA_yWlSbGtZ";

export const supabase = () => createClient(url, key);
