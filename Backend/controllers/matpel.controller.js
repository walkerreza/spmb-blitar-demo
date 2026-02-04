import Matpel from "../models/matpel.model.js";
import { Op } from "sequelize";

/**
 * Mendapatkan semua data matpel
 * @param {Object} req - Request object dari Express
 * @param {Object} res - Response object dari Express
 */
export const getAllMatpel = async (req, res) => {
    try {
        const matpel = await Matpel.findAll({
            order: [['id_matpel', 'ASC']] // Urutkan berdasarkan nama
        });

        res.json({
            message: "Berhasil mendapatkan data matpel",
            data: matpel
        });
    } catch (error) {
        res.status(500).json({
            message: "Gagal mendapatkan data matpel",
            error: error.message
        });
    }
};

/* 
 * Mendapatkan data matpel berdasarkan id_tipe_matpel
 * @param {Object} req - Request object dari Express
 * @param {Object} res - Response object dari Express
 */
export const getMatpelByIdTipe = async (req, res) => {
    try {
        const matpel = await Matpel.findAll({
            where: {
                id_tipe_matpel: req.params.id_tipe_matpel
            }
        });

        res.json({
            message: "Berhasil mendapatkan data matpel",
            data: matpel
        });
    } catch (error) {
        res.status(500).json({
            message: "Gagal mendapatkan data matpel",
            error: error.message
        });
    }
};