import { createContext, useContext, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../services/supabase';

const AuthContext = createContext(null);
export function AuthProvider(
    { children }) {
    const [user, setUser] = useState(null),
        [role, setRole] = useState('guest'),
        [loading, setLoading] = useState(true),
        [demoAdmin, setDemoAdmin] = useState(false);
    useEffect(() => {
        if (!isSupabaseConfigured) {
            setLoading(false);
            return;
        }
        supabase
            .auth
            .getUser()
            .then(
                async ({ data }) => {
                    setUser(data.user);
                    if (data.user) {
                        const { data: p } = await supabase
                            .from('profiles')
                            .select('role')
                            .eq('id', data.user.id)
                            .single();
                        setRole(p?.role || 'guest');
                    }
                    setLoading(false);
                });
        const { data: { subscription } } = supabase
            .auth
            .onAuthStateChange(async (_event, session) => {
                setUser(session?.user || null);
                if (session?.user) {
                    const { data: p } = await supabase
                        .from('profiles')
                        .select('role')
                        .eq('id', session.user.id)
                        .single();
                    setRole(p?.role || 'guest');
                } else setRole('guest');
            });
        return () => subscription
            .unsubscribe();
    }, []);
    const login = async (email, password) => {
        if (!isSupabaseConfigured) throw new Error('Live sign-in needs Supabase credentials. Use demo browsing or demo admin mode.');
        const { data, error } = await supabase
            .auth
            .signInWithPassword({ email, password });
        if (error) throw error;
        setUser(data.user);
    };
    const register = async (email, password, name) => {
        if (!isSupabaseConfigured) throw new Error('Registration needs Supabase credentials. Configure Supabase to enable live accounts.');
        const { error } =
            await supabase
                .auth
                .signUp({
                    email,
                    password,
                    options: { data: { full_name: name } }
                });
        if (error) throw error;
    };
    const logout = async () => {
        if (isSupabaseConfigured) await supabase
            .auth
            .signOut();
        setUser(null);
        setRole('guest');
        setDemoAdmin(false);
    };
    return <AuthContext.Provider value=
        {{
            user, role, loading, demoAdmin, login, register, logout, enableDemoAdmin: () =>
                setDemoAdmin(true)
        }}>{children}

    </AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
