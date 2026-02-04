import { Sequelize } from "sequelize";
import db from "../config/db.config.js";
import Pendaftaran from "../models/pendaftaran.model.js";
import Matpel from "../models/matpel.model.js";
import JenisNilai from "../models/jenis_nilai.model.js";

const { DataTypes } = Sequelize;
const PendaftarNilaiMatpel = db.define("pendaftar_nilai_matpel", {
    id_pendaftar_nilai_matpel: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    id_pendaftaran: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'pendaftaran',
            key: 'id_pendaftaran'
        }
    },
    id_matpel: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'matpel',
            key: 'id_matpel'
        }
    },
    id_jenis_nilai: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'jenis_nilai',
            key: 'id_jenis_nilai'
        }
    },
    nilai: {
        type: DataTypes.FLOAT,
        allowNull: false
    },
    create_time: {
        type: DataTypes.INTEGER
    },
    created_by_id: {
        type: DataTypes.INTEGER
    },
    status: {
        type: DataTypes.INTEGER
    }
}, {
    timestamps: false,
    freezeTableName: true
});

export default PendaftarNilaiMatpel;

// Definisakan Relasi
PendaftarNilaiMatpel.belongsTo(Pendaftaran, { foreignKey: 'id_pendaftaran' });
PendaftarNilaiMatpel.belongsTo(Matpel, { foreignKey: 'id_matpel' });
PendaftarNilaiMatpel.belongsTo(JenisNilai, { foreignKey: 'id_jenis_nilai' });
