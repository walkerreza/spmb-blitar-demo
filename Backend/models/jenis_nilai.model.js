import { Sequelize } from "sequelize";
import db from "../config/db.config.js";

const { DataTypes } = Sequelize;
const JenisNilai = db.define("jenis_nilai", {
    id_jenis_nilai: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    nama_jenis_nilai: {
        type: DataTypes.STRING(100),
    },
    status: {
        type: DataTypes.INTEGER,
    }
}, {
    timestamps: false,
    freezeTableName: true
});

export default JenisNilai;