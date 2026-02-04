import PendaftarNilaiMatpel from "../models/pendaftar_nilai_matpel.model.js";
import { Op } from "sequelize";

/**
 * Mendapatkan semua data pendaftar nilai matpel
 * @param {Object} req - Request object dari Express
 * @param {Object} res - Response object dari Express
 */
export const getAllPendaftarNilaiMatpel = async (req, res) => {
    try {
        const pendaftarNilaiMatpel = await PendaftarNilaiMatpel.findAll({
            order: [['id_pendaftar_nilai_matpel', 'ASC']] // Urutkan berdasarkan nama
        });

        res.json({
            message: "Berhasil mendapatkan data pendaftar nilai matpel",
            data: pendaftarNilaiMatpel
        });
    } catch (error) {
        res.status(500).json({
            message: "Gagal mendapatkan data pendaftar nilai matpel",
            error: error.message
        });
    }
};