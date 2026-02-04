import multer from "multer";
import path from "path";
import fs from "fs";

/**
 * Fungsi untuk membuat storage berdasarkan path tujuan
 * @param {string} uploadPath - Path tujuan upload (relatif ke root)
 * @param {string} prefix - Prefix untuk nama file (optional)
 * @returns {multer.StorageEngine}
 */
const createStorage = (uploadPath, prefix = '') => {
    return multer.diskStorage({
        destination: function (req, file, cb) {
            // Buat direktori jika belum ada
            if (!fs.existsSync(uploadPath)) {
                fs.mkdirSync(uploadPath, { recursive: true });
            }
            cb(null, uploadPath);
        },
        filename: function (req, file, cb) {
            const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
            cb(null, prefix + uniqueSuffix + path.extname(file.originalname));
        }
    });
};

// Filter file upload (hanya gambar)
const fileFilter = (req, file, cb) => {
    const fileTypes = /jpeg|jpg|png|gif/;
    const mimetype = fileTypes.test(file.mimetype);
    const extname = fileTypes.test(path.extname(file.originalname).toLowerCase());
    
    if (mimetype && extname) {
        return cb(null, true);
    }
    cb(new Error('Error: Hanya file gambar yang diperbolehkan!'));
};

// Konfigurasi multer untuk banner
const bannerStorage = createStorage('./content/images/banner', 'banner-');
const uploadBanner = multer({ 
    storage: bannerStorage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024 // Maksimal 5MB
    }
});

// Konfigurasi multer untuk user photo
const userStorage = createStorage('./content/images/user', 'user-');
const userUpload = multer({ 
    storage: userStorage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024 // Maksimal 5MB
    }
});

/**
 * Mendapatkan subfolder dan prefix berdasarkan jenis dokumen
 * @param {string} fieldname - Nama field dokumen
 * @returns {Object} Object berisi subfolder dan prefix
 */
const getFileConfig = (fieldname) => {
    const config = {
        // Dokumen di Menu Uploads User Pendaftar
        'dok_foto': { folder: 'foto', prefix: 'foto' },
        'dok_akta': { folder: 'akta', prefix: 'akta' },
        'dok_kk': { folder: 'kk', prefix: 'kk' },
        'dok_kia': { folder: 'kia', prefix: 'kia' },
        'dok_skhun': { folder: 'skhun', prefix: 'skhun' },
        'dok_skdomisili': { folder: 'skdomisili', prefix: 'skdomisili' },
        'dok_sptjn_pendaftar': { folder: 'sptjn_pendaftar', prefix: 'sptjn_pendaftar' },
        'dok_ijazah': { folder: 'ijazah', prefix: 'ijazah' },
        'dok_bukti_pendukung_afirmasi': { folder: 'bukti_pendukung_afirmasi', prefix: 'bukti_pendukung_afirmasi' },
        'dok_bukti_pendukung_mutasi': { folder: 'bukti_pendukung_mutasi', prefix: 'bukti_pendukung_mutasi' },
        'dok_keterangan_disabilitas': { folder: 'keterangan_disabilitas', prefix: 'keterangan_disabilitas' },
        //
        'dok_transkrip': { folder: 'transkrip', prefix: 'transkrip' },
        'dok_piagam': { folder: 'piagam', prefix: 'piagam' },
        'dok_prestasi': { folder: 'prestasi', prefix: 'prestasi' },
        'dok_skpindah': { folder: 'sk_pindah', prefix: 'sk_pindah' },
        'dok_skdomisili': { folder: 'sk_domisili', prefix: 'sk_domisili' },
        'dok_pkh': { folder: 'pkh', prefix: 'pkh' },
        'dok_kks': { folder: 'kks', prefix: 'kks' },
        'dok_kip': { folder: 'kip', prefix: 'kip' },
        'dok_kis': { folder: 'kis', prefix: 'kis' },
        // Dokumen nilai
        'dok_nilai_kepemimpinan': { folder: 'nilai_kepemimpinan', prefix: 'nilai_kepemimpinan' },
        'dok_nilai_prestasi_tambahan': { folder: 'nilai_prestasi_tambahan', prefix: 'nilai_prestasi_tambahan' }
    };
    return config[fieldname] || { folder: 'lainnya', prefix: 'doc' };
};

/**
 * Konfigurasi penyimpanan file upload menggunakan multer
 * @description Mengatur lokasi penyimpanan dan format nama file
 */
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        // Tentukan subfolder berdasarkan jenis dokumen
        const { folder } = getFileConfig(file.fieldname);
        const uploadDir = path.join('content', 'uploads', 'pendaftaran', folder);
        
        // Buat folder jika belum ada
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        // Format nama file: [prefix]-[timestamp]-[random].[ext]
        const { prefix } = getFileConfig(file.fieldname);
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, `${prefix}-${uniqueSuffix}${ext}`);
    }
});

/**
 * Filter file yang diizinkan
 * @description Hanya mengizinkan file dengan format PDF, JPG, JPEG, dan PNG
 */
const dokumenFileFilter = (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Tipe file tidak diizinkan. Hanya file JPG, PNG, dan PDF yang diperbolehkan.'));
    }
};

/**
 * Field untuk upload dokumen
 * @description Daftar field yang digunakan untuk upload dokumen pendaftaran
 */
const uploadFields = [
    // Dokumen di Menu Uploads User Pendaftar
    { name: 'dok_foto', maxCount: 1 },
    { name: 'dok_akta', maxCount: 1 },
    { name: 'dok_kk', maxCount: 1 },
    { name: 'dok_kia', maxCount: 1 },
    { name: 'dok_skhun', maxCount: 1 },
    { name: 'dok_skdomisili', maxCount: 1 },
    { name: 'dok_sptjn_pendaftar', maxCount: 1 },
    { name: 'dok_ijazah', maxCount: 1 },
    { name: 'dok_bukti_pendukung_afirmasi', maxCount: 1 },
    { name: 'dok_bukti_pendukung_mutasi', maxCount: 1 },
    { name: 'dok_keterangan_disabilitas', maxCount: 1 },
    // 
    { name: 'dok_transkrip', maxCount: 1 },
    { name: 'dok_piagam', maxCount: 1 },
    { name: 'dok_prestasi', maxCount: 1 },
    { name: 'dok_skpindah', maxCount: 1 },
    { name: 'dok_pkh', maxCount: 1 },
    { name: 'dok_kks', maxCount: 1 },
    { name: 'dok_kip', maxCount: 1 },
    { name: 'dok_kis', maxCount: 1 },
    // Dokumen nilai
    { name: 'dok_nilai_kepemimpinan', maxCount: 1 },
    { name: 'dok_nilai_prestasi_tambahan', maxCount: 1 }
];

/**
 * Konfigurasi upload file
 * @description Inisialisasi multer dengan konfigurasi storage, filter, dan batasan ukuran file
 */
const uploadDokumen = multer({
    storage: storage,
    fileFilter: dokumenFileFilter,
    limits: {
        fileSize: 2 * 1024 * 1024 // Maksimal 2MB
    }
});

// Export middleware untuk banner
export default uploadBanner;

// Export middleware untuk user photo
export const uploadUser = userUpload.single('photo');

// Export middleware untuk dokumen
export const uploadDokumenFields = uploadDokumen.fields(uploadFields);

// Export middleware untuk dokumen nilai kepemimpinan
export const uploadDokumenNilaiKepemimpinan = uploadDokumen.single('dok_nilai_kepemimpinan');

// Export middleware untuk dokumen nilai prestasi tambahan
export const uploadDokumenNilaiPrestasiTambahan = uploadDokumen.single('dok_nilai_prestasi_tambahan');

/**
 * Konfigurasi multer untuk dokumen Pakta Integritas dan SK Panitia
 * @description Mengatur penyimpanan dan filter file untuk dokumen Pakta Integritas dan SK Panitia
 */
const paktaSkStorage = createStorage('./content/uploads/pakta_integritas', 'pakta-');
const skPanitiaStorage = createStorage('./content/uploads/sk_panitia', 'sk-');

// Konfigurasi multer untuk dokumen Pakta Integritas dan SK Panitia
const dokumenPaktaSkFilter = (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Tipe file tidak diizinkan. Hanya file JPG, PNG, dan PDF yang diperbolehkan.'));
    }
};

// Konfigurasi upload untuk Pakta Integritas
const uploadPakta = multer({
    storage: paktaSkStorage,
    fileFilter: dokumenPaktaSkFilter,
    limits: {
        fileSize: 5 * 1024 * 1024 // Maksimal 5MB
    }
});

// Konfigurasi upload untuk SK Panitia
const uploadSK = multer({
    storage: skPanitiaStorage,
    fileFilter: dokumenPaktaSkFilter,
    limits: {
        fileSize: 5 * 1024 * 1024 // Maksimal 5MB
    }
});

// Konfigurasi gabungan untuk upload Pakta Integritas dan SK Panitia
const uploadPaktaSK = multer({
    storage: multer.diskStorage({
        destination: function (req, file, cb) {
            let uploadDir;
            
            if (file.fieldname === 'pakta_integritas') {
                uploadDir = './content/uploads/pakta_integritas';
            } else if (file.fieldname === 'sk_panitia') {
                uploadDir = './content/uploads/sk_panitia';
            } else {
                uploadDir = './content/uploads/lainnya';
            }
            
            // Buat direktori jika belum ada
            if (!fs.existsSync(uploadDir)) {
                fs.mkdirSync(uploadDir, { recursive: true });
            }
            cb(null, uploadDir);
        },
        filename: function (req, file, cb) {
            // Format nama file: [prefix]-[timestamp]-[random].[ext]
            const prefix = file.fieldname;
            const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
            const ext = path.extname(file.originalname);
            cb(null, `${prefix}-${uniqueSuffix}${ext}`);
        }
    }),
    fileFilter: dokumenPaktaSkFilter,
    limits: {
        fileSize: 5 * 1024 * 1024 // Maksimal 5MB
    }
});

// Export middleware untuk Pakta Integritas (single file)
export const uploadPaktaIntegritas = uploadPakta.single('pakta_integritas');

// Export middleware untuk SK Panitia (single file)
export const uploadSKPanitia = uploadSK.single('sk_panitia');

// Export middleware untuk upload Pakta Integritas dan SK Panitia (multiple fields)
export const uploadPaktaSKFields = uploadPaktaSK.fields([
    { name: 'pakta_integritas', maxCount: 1 },
    { name: 'sk_panitia', maxCount: 1 }
]);

// Log untuk debugging middleware
const logMiddleware = (req, res, next) => {
    console.log('Request masuk ke middleware multer');
    console.log('Request files sebelum multer:', req.files);
    console.log('Request body sebelum multer:', req.body);
    next();
};

// Middleware gabungan dengan log
export const uploadPaktaSKFieldsWithLog = (req, res, next) => {
    logMiddleware(req, res, () => {
        uploadPaktaSKFields(req, res, (err) => {
            if (err) {
                console.error('Error multer middleware:', err);
                return next(err);
            }
            console.log('Request files setelah multer:', req.files);
            console.log('Request body setelah multer:', req.body);
            next();
        });
    });
};