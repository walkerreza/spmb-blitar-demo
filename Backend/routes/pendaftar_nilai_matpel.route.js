import express from "express";

import {
    getAllPendaftarNilaiMatpel,
} from "../controllers/pendaftar_nilai_matpel.controller.js";

const router = express.Router();

router.get("/", getAllPendaftarNilaiMatpel);

export default router;
