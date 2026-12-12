
import { createContext, useContext, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../services/supabase';

const AuthContext = createContext(null);

async function fetchUserRole(userId) {
    const { data, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', userId)
        .maybeSingle();

    if (error) throw error;

    return data?.role || 'guest';
}

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [role, setRole] = useState('guest');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!isSupabaseConfigured) {
            setLoading(false);
            return;
        }

        let active = true;

        const syncSession = async (session) => {
            const currentUser = session?.user || null;

            if (!active) return;

            setUser(currentUser);

            if (!currentUser) {
                setRole('guest');
                setLoading(false);
                return;
            }

            try {
                const currentRole = await fetchUserRole(currentUser.id);

                if (active) setRole(currentRole);
            } catch (error) {
                console.error('Profile role load failed:', error);

                if (active) setRole('guest');
            } finally {
                if (active) setLoading(false);
            }
        };

        const {
            data: { subscription }
        } = supabase.auth.onAuthStateChange((_event, session) => {
            // Run profile query after the auth callback completes.
            Promise.resolve().then(() => syncSession(session));
        });

        supabase.auth.getSession()
            .then(({ data, error }) => {
                if (error) throw error;
                return syncSession(data.session);
            })
            .catch((error) => {
                console.error('Session restore failed:', error);
                if (active) {
                    setUser(null);
                    setRole('guest');
                    setLoading(false);
                }
            });

        return () => {
            active = false;
            subscription.unsubscribe();
        };
    }, []);

    const login = async (email, password) => {
        if (!isSupabaseConfigured) {
            throw new Error('Live sign-in is currently unavailable.');
        }

        const { data, error } = await supabase.auth.signInWithPassword({
            email: email.trim(),
            password
        });

        if (error) throw error;

        const currentRole = await fetchUserRole(data.user.id);

        setUser(data.user);
        setRole(currentRole);

        return {
            user: data.user,
            role: currentRole
        };
    };

    const register = async (email, password, name, redirect = '') => {
    if (!isSupabaseConfigured) {
        throw new Error('Registration is currently unavailable.');
    }

    const safeRedirect = redirect.startsWith('/booking')
        ? redirect
        : '';

    const callbackUrl = new URL(
        '/login',
        window.location.origin
    );

    callbackUrl.searchParams.set('verified', '1');

    if (safeRedirect) {
        callbackUrl.searchParams.set('redirect', safeRedirect);
    }

    const { error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
            emailRedirectTo: callbackUrl.toString(),
            data: {
                full_name: name.trim()
            }
        }
    });

    if (error) throw error;
};

    const logout = async () => {
        if (isSupabaseConfigured) {
            const { error } = await supabase.auth.signOut();
            if (error) throw error;
        }

        setUser(null);
        setRole('guest');
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                role,
                loading,
                login,
                register,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
