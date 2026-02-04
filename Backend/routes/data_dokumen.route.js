import express from "express";

import {
    getAllDataDokumen,
    getDataDokumenById,    
    updateDataDokumen,
    uploadDokumen,
    downloadDokumen,
    getDataDokumenBySekolahId
} from "../controllers/data_dokumen.controller.js";

const router = express.Router();

router.get("/", getAllDataDokumen);
router.get("/sekolah/:id_sekolah", getDataDokumenBySekolahId);
router.get("/download/:id/:type", downloadDokumen);
router.get("/:id", getDataDokumenById);
router.put("/:id", updateDataDokumen);
router.post("/upload", uploadDokumen);

export default router;