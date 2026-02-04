import { Navigate, useLocation } from 'react-router-dom';

const getUserData = () => {
  try {
    const userData = localStorage.getItem('userData') || sessionStorage.getItem('userData');
    if (!userData) {
      return null;
    }
    const parsedData = JSON.parse(userData);
    return parsedData;
  } catch (error) {
    // Jika terjadi error parsing, hapus data yang rusak
    localStorage.removeItem('userData');
    sessionStorage.removeItem('userData');
    return null;
  }
};

export const AuthGuard = ({ children, allowedGroups }) => {
  const location = useLocation();
  const userData = getUserData();

  if (!userData || !userData.token) {
    // Simpan rute yang ingin dikunjungi untuk redirect setelah login
    sessionStorage.setItem('redirectAfterLogin', location.pathname);
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Periksa apakah token masih valid dengan request ke API
  // Ini adalah solusi sementara, idealnya menggunakan middleware
  const checkToken = async () => {
    try {
      // Bisa ditambahkan endpoint untuk validasi token jika ada
      return true; // Anggap token valid untuk sementara
    } catch (error) {
      return false;
    }
  };

  // Konversi id_grup_user ke number untuk perbandingan yang aman
  const userGroupId = parseInt(userData.id_grup_user);

  if (!allowedGroups.includes(userGroupId)) {
    
    switch(userGroupId) {
      case 1: // Dinas
        return <Navigate to="/superadmin" replace />;
      case 2: // Sekolah
        return <Navigate to="/admin" replace />;
      case 3: // Pendaftar
        return <Navigate to="/user" replace />;
      case 4: // Operator Bidang PAUD/TK
      case 5: // Operator Bidang SD
      case 6: // Operator Bidang SMP
      case 7: // Operator Bidang KEMENAG
        return <Navigate to="/superadmin" replace />;
      default:
        return <Navigate to="/" replace />;
    }
  }

  return children;
};

// Guard untuk Pendaftar (User)
export const UserGuard = ({ children }) => {
  return <AuthGuard allowedGroups={[3]}>{children}</AuthGuard>;
};

// Guard untuk Admin Dinas dan Operator Bidang
export const SuperAdminGuard = ({ children }) => {
  return <AuthGuard allowedGroups={[1, 4, 5, 6, 7]}>{children}</AuthGuard>;
};

// Guard untuk Admin Sekolah
export const AdminGuard = ({ children }) => {
  return <AuthGuard allowedGroups={[2]}>{children}</AuthGuard>;
};

// Guard untuk Operator Bidang PAUD/TK
export const PaudTkGuard = ({ children }) => {
  return <AuthGuard allowedGroups={[1, 4]}>{children}</AuthGuard>;
};

// Guard untuk Operator Bidang SD
export const SdGuard = ({ children }) => {
  return <AuthGuard allowedGroups={[1, 5]}>{children}</AuthGuard>;
};

// Guard untuk Operator Bidang SMP
export const SmpGuard = ({ children }) => {
  return <AuthGuard allowedGroups={[1, 6]}>{children}</AuthGuard>;
};

// Guard untuk Operator Bidang KEMENAG
export const KemenagGuard = ({ children }) => {
  return <AuthGuard allowedGroups={[1, 7]}>{children}</AuthGuard>;
};

// Guard untuk Media & Informasi (hanya DINAS)
export const MediaInfoGuard = ({ children }) => {
  return <AuthGuard allowedGroups={[1]}>{children}</AuthGuard>;
};
