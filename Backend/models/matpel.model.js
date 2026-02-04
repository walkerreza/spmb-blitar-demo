import { Sequelize } from "sequelize";
import db from "../config/db.config.js";

const { DataTypes } = Sequelize;
const Matpel = db.define("matpel", {
    id_matpel: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    nama_matpel: {
        type: DataTypes.STRING(100),
    },
    id_tipe_matpel: {
        type: DataTypes.INTEGER,
    },
    status: {
        type: DataTypes.INTEGER,
    }
},{
    timestamps: false,
    freezeTableName: true
});

export default Matpel;