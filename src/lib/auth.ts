import bcryptjs from 'bcryptjs';
import { supabase } from './supabase';

export async function loginAdmin(email: string, password: string) {
  try {
    const { data, error } = await supabase
      .from('admin_users')
      .select('id, email, password_hash, full_name, role')
      .eq('email', email)
      .maybeSingle();

    if (error) throw error;
    if (!data) {
      return { success: false, error: 'Credenciales inválidas' };
    }

    const passwordMatch = bcryptjs.compareSync(password, data.password_hash);
    if (!passwordMatch) {
      return { success: false, error: 'Credenciales inválidas' };
    }

    return {
      success: true,
      user: {
        id: data.id,
        email: data.email,
        fullName: data.full_name,
        role: data.role,
      },
    };
  } catch (error) {
    console.error('Login error:', error);
    return { success: false, error: 'Error al iniciar sesión' };
  }
}
