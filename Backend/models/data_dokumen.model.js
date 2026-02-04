import { Sequelize } from "sequelize";
import db from "../config/db.config.js";

const { DataTypes } = Sequelize;
const DataDokumen = db.define("data_dokumen", {
    id_data_dokumen: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    id_sekolah: {
        type: DataTypes.INTEGER,
    },
    dok_pakta_integritas: {
        type: DataTypes.STRING(255),
    },
    dok_sk_panitia: {
        type: DataTypes.STRING(255),
    },
    status: {
        type: DataTypes.INTEGER,
    }
},{
    timestamps: false,
    freezeTableName: true
});

export default DataDokumen;
