import { verifyToken, verifyGroups } from './VerifyToken.js';

/**
 * Middleware untuk memverifikasi akses Dinas
 * Hanya user dengan grup Dinas (ID: 1) dan Bidang (ID: 4,5,6,7) yang bisa mengakses
 * Digunakan untuk melindungi endpoint yang hanya boleh diakses oleh Dinas dan Bidang
 * 
 * Cara penggunaan di route:
 * router.post('/endpoint', verifyDinas, controller);
 */
export const verifyDinas = [
    verifyToken,
    verifyGroups([1, 4, 5, 6, 7]) // ID 1=Dinas, 4=Bidang PAUD/TK, 5=Bidang SD, 6=Bidang SMP, 7=Bidang Kemenag
];