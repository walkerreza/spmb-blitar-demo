import express from "express";

import {
    getAllMatpel,
    getMatpelByIdTipe
} from "../controllers/matpel.controller.js";

const router = express.Router();

router.get("/", getAllMatpel);
router.get("/:id_tipe_matpel", getMatpelByIdTipe);

export default router;
