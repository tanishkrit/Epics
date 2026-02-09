import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

const firebaseConfig = {
  apiKey: 'AIzaSyC9jFG_2H1eXUB3Xo3ZeBPiyR6BZ_P_Xl4',
  authDomain: 'hostelcms.firebaseapp.com',
  projectId: 'hostelcms',
  storageBucket: 'hostelcms.firebasestorage.app',
  messagingSenderId: '412133368076',
  appId: '1:412133368076:web:f049282dd1e20ce035a929',
  measurementId: 'G-DLRPJKKEDW',
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
