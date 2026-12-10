import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://zoyityvjxvcittkroogh.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpveWl0eXZqeHZjaXR0a3Jvb2doIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ3OTY1MTIsImV4cCI6MjExMDM3MjUxMn0.LLNbobmZS945yCfCATEw4dAWyTxARxKgdUEYKklkRZo';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
