import DataDokumen from "../models/data_dokumen.model.js";
import { uploadPaktaSKFields, uploadPaktaSKFieldsWithLog } from "../config/multer.config.js";
import fs from "fs";
import path from "path";

/**
 * Controller untuk mengelola data dokumen
 */

// Mendapatkan semua data dokumen
export const getAllDataDokumen = async (req, res) => {
    try {
        const dataDokumen = await DataDokumen.findAll({
            order: [['id_data_dokumen', 'DESC']]
        });
        res.json(dataDokumen);
    } catch (error) {
        res.status(500).json({
            message: error.message,
            error: "Gagal mengambil data dokumen"
        });
    }
};

// Mendapatkan data dokumen berdasarkan ID
export const getDataDokumenById = async (req, res) => {
    try {
        const dataDokumen = await DataDokumen.findByPk(req.params.id);
        if (!dataDokumen) {
            return res.status(404).json({
                message: "Data dokumen tidak ditemukan"
            });
        }
        res.json(dataDokumen);
    } catch (error) {
        res.status(500).json({
            message: error.message,
            error: "Gagal mengambil data dokumen"
        });
    }
};



// Upload dokumen Pakta Integritas dan SK Panitia
export const uploadDokumen = async (req, res) => {
    try {
        // Log untuk debugging
        console.log('Request untuk upload dokumen diterima');
        console.log('Request body:', req.body);
        console.log('Request files:', req.files);
        
        // Gunakan middleware dengan log untuk debugging
        uploadPaktaSKFieldsWithLog(req, res, async function(err) {
            if (err) {
                // Error dari multer atau lainnya
                console.error('Multer error:', err);
                return res.status(400).json({
                    status: false,
                    message: err.message
                });
            }
            
            console.log('Files setelah multer processing:', req.files);
            
            // Jika tidak ada file yang diupload
            if (!req.files || Object.keys(req.files).length === 0) {
                return res.status(400).json({
                    status: false,
                    message: "Tidak ada file yang diupload"
                });
            }
            
            // Persiapkan data untuk disimpan ke database
            const fileData = {};
            
            // Log semua keys dari req.files untuk debugging
            console.log('Keys dari req.files:', Object.keys(req.files));
            
            // Proses file pakta_integritas jika ada
            if (req.files.pakta_integritas) {
                console.log('File pakta_integritas ditemukan:', req.files.pakta_integritas);
                const file = req.files.pakta_integritas[0];
                fileData.dok_pakta_integritas = file.path.replace(/\\/g, '/');
                fileData.pakta_integritas_nama = file.originalname;
                fileData.pakta_integritas_tipe = file.mimetype;
                fileData.pakta_integritas_ukuran = file.size;
            }
            
            // Proses file sk_panitia jika ada
            if (req.files.sk_panitia) {
                console.log('File sk_panitia ditemukan:', req.files.sk_panitia);
                const file = req.files.sk_panitia[0];
                fileData.dok_sk_panitia = file.path.replace(/\\/g, '/');
                fileData.sk_panitia_nama = file.originalname;
                fileData.sk_panitia_tipe = file.mimetype;
                fileData.sk_panitia_ukuran = file.size;
            }
            
            // Tambahkan id_sekolah jika ada
            if (req.body.id_sekolah) {
                fileData.id_sekolah = req.body.id_sekolah;
            }
            
            // Pastikan ada data yang akan disimpan
            if (Object.keys(fileData).length === 0) {
                return res.status(400).json({
                    status: false,
                    message: "Tidak ada data dokumen yang valid untuk disimpan"
                });
            }
            
            console.log('Data yang akan disimpan ke database:', fileData);
            
            // Update atau buat data dokumen baru
            let dataDokumen;
            
            if (req.body.id_data_dokumen) {
                // Update data dokumen yang sudah ada
                dataDokumen = await DataDokumen.findByPk(req.body.id_data_dokumen);
                if (!dataDokumen) {
                    return res.status(404).json({
                        status: false,
                        message: "Data dokumen tidak ditemukan"
                    });
                }
                await dataDokumen.update(fileData);
            } else {
                // Buat data dokumen baru
                dataDokumen = await DataDokumen.create({
                    ...fileData,
                    status: 1 // Tambahkan status default (1 = aktif)
                });
            }
            
            res.status(200).json({
                status: true,
                message: "Dokumen berhasil diupload",
                data: dataDokumen
            });
        });
    } catch (error) {
        console.error('Error dalam fungsi uploadDokumen:', error);
        res.status(500).json({
            status: false,
            message: error.message,
            error: "Gagal mengupload dokumen"
        });
    }
}

// Mengupdate data dokumen
export const updateDataDokumen = async (req, res) => {
    try {
        const dataDokumen = await DataDokumen.findByPk(req.params.id);
        if (!dataDokumen) {
            return res.status(404).json({
                message: "Data dokumen tidak ditemukan"
            });
        }
        await dataDokumen.update(req.body);
        res.json(dataDokumen);
    } catch (error) {
        res.status(500).json({
            message: error.message,
            error: "Gagal mengupdate data dokumen"
        });
    }
};

// Download dokumen berdasarkan ID dan jenis dokumen
export const downloadDokumen = async (req, res) => {
    try {
        const { id, type } = req.params;
        
        // Log untuk debugging
        console.log(`Request download dokumen dengan ID: ${id}, Tipe: ${type}`);
        
        // Validasi tipe dokumen
        if (!['pakta_integritas', 'sk_panitia'].includes(type)) {
            return res.status(400).json({
                status: false,
                message: "Tipe dokumen tidak valid"
            });
        }
        
        if (!type || (type !== 'pakta_integritas' && type !== 'sk_panitia')) {
            console.error(`Tipe dokumen tidak valid: ${type}`);
            return res.status(400).json({
                status: false,
                message: "Tipe dokumen tidak valid, harus 'pakta_integritas' atau 'sk_panitia'"
            });
        }
        
        // Cari data dokumen berdasarkan ID
        const dataDokumen = await DataDokumen.findByPk(id);
        
        if (!dataDokumen) {
            console.error(`Data dokumen dengan ID ${id} tidak ditemukan`);
            return res.status(404).json({
                status: false,
                message: "Data dokumen tidak ditemukan"
            });
        }
        
        console.log('Data dokumen ditemukan:', dataDokumen.toJSON());
        
        // Tentukan path file berdasarkan tipe dokumen
        let filePath;
        if (type === 'pakta_integritas') {
            filePath = dataDokumen.dok_pakta_integritas;
        } else if (type === 'sk_panitia') {
            filePath = dataDokumen.dok_sk_panitia;
        }
        
        console.log(`Path file dokumen ${type}: ${filePath}`);
        
        // Periksa apakah file ada
        if (!filePath) {
            console.error(`Path file untuk dokumen ${type} tidak ditemukan dalam database`);
            return res.status(404).json({
                status: false,
                message: `Dokumen ${type} tidak ditemukan`
            });
        }
        
        // Normalisasi path file
        const normalizedPath = path.normalize(filePath);
        console.log(`Path file yang dinormalisasi: ${normalizedPath}`);
        
        // Periksa apakah file ada di sistem file
        if (!fs.existsSync(normalizedPath)) {
            console.error(`File tidak ditemukan di server: ${normalizedPath}`);
            return res.status(404).json({
                status: false,
                message: "File tidak ditemukan di server"
            });
        }
        
        // Tentukan nama file untuk download
        const fileName = path.basename(normalizedPath);
        console.log(`Nama file untuk download: ${fileName}`);
        
        // Tentukan Content-Type berdasarkan ekstensi file
        const ext = path.extname(normalizedPath).toLowerCase();
        let contentType = 'application/octet-stream'; // Default content type
        
        if (ext === '.pdf') {
            contentType = 'application/pdf';
        } else if (ext === '.jpg' || ext === '.jpeg') {
            contentType = 'image/jpeg';
        } else if (ext === '.png') {
            contentType = 'image/png';
        }
        
        console.log(`Content-Type: ${contentType}`);
        
        // Set header untuk download
        res.setHeader('Content-Type', contentType);
        res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
        
        // Kirim file sebagai response
        const fileStream = fs.createReadStream(normalizedPath);
        
        fileStream.on('error', (err) => {
            console.error("Error saat membaca file:", err);
            if (!res.headersSent) {
                return res.status(500).json({
                    status: false,
                    message: "Gagal membaca file"
                });
            }
        });
        
        fileStream.pipe(res);
    } catch (error) {
        console.error('Error dalam fungsi downloadDokumen:', error);
        if (!res.headersSent) {
            res.status(500).json({
                status: false,
                message: error.message,
                error: "Gagal mendownload dokumen"
            });
        }
    }
};

// Mendapatkan dokumen berdasarkan ID sekolah
export const getDataDokumenBySekolahId = async (req, res) => {
    try {
        const { id_sekolah } = req.params;
        
        if (!id_sekolah) {
            return res.status(400).json({
                status: false,
                message: "ID Sekolah diperlukan"
            });
        }
        
        const dataDokumen = await DataDokumen.findOne({
            where: { id_sekolah }
        });
        
        if (!dataDokumen) {
            return res.status(200).json({
                status: true,
                message: "Data dokumen belum tersedia",
                data: null
            });
        }
        
        res.status(200).json({
            status: true,
            message: "Data dokumen berhasil diambil",
            data: dataDokumen
        });
        
    } catch (error) {
        console.error('Error dalam fungsi getDataDokumenBySekolahId:', error);
        res.status(500).json({
            status: false,
            message: error.message,
            error: "Gagal mengambil data dokumen"
        });
    }
};

