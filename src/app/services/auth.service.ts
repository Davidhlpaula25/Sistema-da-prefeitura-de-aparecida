import { Injectable } from '@angular/core';
import { 
  Auth, 
  signInWithEmailAndPassword, 
  signOut, 
  authState,
  User
} from '@angular/fire/auth';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  user$: Observable<User | null>;

  constructor(private auth: Auth) {
    this.user$ = authState(this.auth);
  }

  /**
   * Faz login com email e senha
   */
  async login(email: string, senha: string): Promise<void> {
    try {
      await signInWithEmailAndPassword(this.auth, email, senha);
    } catch (erro: any) {
      console.error('Erro ao fazer login:', erro);
      throw this.traduzirErro(erro.code);
    }
  }

  /**
   * Faz logout
   */
  async logout(): Promise<void> {
    await signOut(this.auth);
  }

  /**
   * Verifica se está autenticado
   */
  isAuthenticated(): boolean {
    return this.auth.currentUser !== null;
  }

  /**
   * Obtém o usuário atual
   */
  getCurrentUser(): User | null {
    return this.auth.currentUser;
  }

  /**
   * Traduz erros do Firebase para português
   */
  private traduzirErro(codigo: string): string {
    const erros: { [key: string]: string } = {
      'auth/user-not-found': 'Usuário não encontrado',
      'auth/wrong-password': 'Senha incorreta',
      'auth/invalid-email': 'Email inválido',
      'auth/user-disabled': 'Usuário desabilitado',
      'auth/too-many-requests': 'Muitas tentativas. Tente novamente mais tarde',
      'auth/network-request-failed': 'Erro de conexão',
      'auth/invalid-credential': 'Credenciais inválidas'
    };
    
    return erros[codigo] || 'Erro ao fazer login. Tente novamente.';
  }
}
