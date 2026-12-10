import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://zoyityvjxvcittkroogh.supabase.co/rest/v1/';
const supabaseAnonKey = 'sb_publishable_ks_8ssCVShPf9YS34fjQIg_UZ58ojU5';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
