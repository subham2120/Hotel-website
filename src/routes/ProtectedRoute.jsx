import {Navigate} from 'react-router-dom';
import {useAuth} from '../context/AuthContext';
import {isSupabaseConfigured} from '../services/supabase';import Loader from '../components/common/Loader';

export default function ProtectedRoute({children,admin=false}){
  const {user,role,demoAdmin,loading}=useAuth();
  if(loading)return <Loader label="Loading your account…"/>;
  if(admin?!(role==='admin'||demoAdmin):!user&&!demoAdmin&&isSupabaseConfigured)
    return <Navigate to="/login" replace/>;
  return children;
}
