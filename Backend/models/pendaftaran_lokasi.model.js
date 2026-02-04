import { Sequelize } from "sequelize";
import db from "../config/db.config.js";
import Pendaftaran from "./pendaftaran.model.js";

const { DataTypes } = Sequelize;
const PendaftaranLokasi = db.define("pendaftaran_lokasi", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    id_pendaftaran: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    longitude: {
        type: DataTypes.STRING(53),
        allowNull: true,  
    },
    latitude: {
        type: DataTypes.STRING(53),
        allowNull: true,
    },
    validasi_1: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    validasi_2: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
},{
    timestamps: false,
    freezeTableName: true
})

export default PendaftaranLokasi