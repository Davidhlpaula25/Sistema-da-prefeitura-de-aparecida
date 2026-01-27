export const environment = {
  production: false,
  firebaseConfig: {
apiKey: "AIzaSyDHJffzEpZiG6QX-S1ITKCOrxbTuVqcJTQ",
  authDomain: "sistema-processos-prefeitura.firebaseapp.com",
  projectId: "sistema-processos-prefeitura",
  storageBucket: "sistema-processos-prefeitura.firebasestorage.app",
  messagingSenderId: "989995085428",
  appId: "1:989995085428:web:0e2c3a589302fab6dfeb21",
  measurementId: "G-5F4EFNY45E"
  },
  // Configurações da API do sistema original (PostgreSQL)
  apiSistemaOriginal: {
    url: 'http://localhost:3000/api',  // URL da API do sistema original
    apiKey: 'SUA_CHAVE_API_AQUI',      // Chave de autenticação
    timeout: 30000                      // Timeout em milissegundos
  }
};
