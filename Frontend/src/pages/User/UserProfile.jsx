import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import axios from 'axios';
import {
  Card,
  Typography,
  Radio,
} from "@material-tailwind/react";
import UserSidebar from '../../components/common/User/UserSidebar';
import UserHeader from '../../components/common/User/UserHeader';
import UserFooter from '../../components/common/User/UserFooter';
import SaveButton from '../../components/element/Button/variant/SaveButton';
import Maps from '../../components/element/Card/Maps';
import { InputField, TextAreaField } from '../../components/forms/FormsVariant/Forms';
import { UserGuard } from '../../utils/AuthGuard';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useNavigate } from 'react-router-dom';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import { FaUniversity } from 'react-icons/fa';
import { FaTimes } from 'react-icons/fa';
import { calculateDistance, sortLocationsByDistance } from '../../utils/distance';
import moment from 'moment-timezone';

const UserProfile = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(window.innerWidth >= 768);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [coordinates, setCoordinates] = useState(null);
  const [center, setCenter] = useState({ lat: -8.0952, lng: 112.1722 }); // Koordinat Blitar
  const [mapType, setMapType] = useState('roadmap');
  const [address, setAddress] = useState('');
  const [isLocating, setIsLocating] = useState(false);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [isCheckboxChecked, setIsCheckboxChecked] = useState(false);
  const [selectedTipeSekolah, setSelectedTipeSekolah] = useState('');
  const [selectedManualTipeSekolah, setSelectedManualTipeSekolah] = useState('');
  const [sekolahOptions, setSekolahOptions] = useState([]);
  const [searchSekolah, setSearchSekolah] = useState('');
  const [showSekolahDropdown, setShowSekolahDropdown] = useState(false);
  const [tipeSekolahOptions, setTipeSekolahOptions] = useState([]);
  const [showJalurPendaftaran, setShowJalurPendaftaran] = useState(false);
  const [isRegularPath, setIsRegularPath] = useState(false);
  const [isPraSekolah, setIsPraSekolah] = useState(false);
  const [manualSekolahTujuan, setManualSekolahTujuan] = useState('');
  const [nearbySchools, setNearbySchools] = useState([]);
  const [sekolahTujuanOptions, setSekolahTujuanOptions] = useState([]);
  const [selectedSchoolIds, setSelectedSchoolIds] = useState([]);
  const [pilihanSekolah, setPilihanSekolah] = useState({
    pilihan1: null,
    pilihan2: null,
    pilihan3: null
  });

  const [formData, setFormData] = useState({
    password: '',
    nik: '',
    nisn: '',
    nama: '',
    tempat_lahir: '',
    tanggal_lahir: '',
    jenis_kelamin: '',
    nomor_telepon: '',
    nama_ayah: '',
    nama_ibu: '',
    alamat: '',
    provinsi: '',
    kabupaten: '',
    kecamatan: '',
    kelurahan: '',
    latitude: '',
    longitude: '',
    sekolah_asal: '',
    id_sekolah_asal: 0,
    id_tipe_sekolah_asal: '',
    tahun_lulus: '',
    id_sekolah_tujuan_1: '',
    id_sekolah_tujuan_2: '',
    id_sekolah_tujuan_3: '',
    sekolah_tujuan_manual: '',
    is_diterima: '',
    id_jalur_pendaftaran: '',
    jarak_sekolah_tujuan_1: 0,
    jarak_sekolah_tujuan_2: 0,
    jarak_sekolah_tujuan_3: 0,
  });
  const [loading, setLoading] = useState(false);
  const mapRef = useRef(null);

  // State untuk menyimpan status jadwal
  const [jadwalDomisiliSD, setJadwalDomisiliSD] = useState({
    tanggal_mulai: null,
    tanggal_selesai: null,
    id_jadwal_pendaftaran: null,
    status: null,
    event: null
  });

  const [jadwalDomisiliSMP, setJadwalDomisiliSMP] = useState({
    tanggal_mulai: null,
    tanggal_selesai: null,
    id_jadwal_pendaftaran: null,
    status: null,
    event: null
  });

  const [jadwalSDData, setJadwalSDData] = useState({
    tanggal_mulai: null,
    tanggal_selesai: null
  });

  // Tambahkan state untuk jadwal prestasi SMP dengan ID 15
  const [jadwalPrestasiSMP, setJadwalPrestasiSMP] = useState({
    tanggal_mulai: null,
    tanggal_selesai: null,
    id_jadwal_pendaftaran: null,
    status: null,
    event: null
  });

  // Tambahkan state untuk jadwal mutasi TK/RA dengan ID 6
  const [jadwalMutasiTK, setJadwalMutasiTK] = useState({
    tanggal_mulai: null,
    tanggal_selesai: null,
    id_jadwal_pendaftaran: null,
    status: null,
    event: null
  });

  // Tambahkan state untuk jadwal mutasi SD/MI dengan ID 18
  const [jadwalMutasiSD, setJadwalMutasiSD] = useState({
    tanggal_mulai: null,
    tanggal_selesai: null,
    id_jadwal_pendaftaran: null,
    status: null,
    event: null
  });

  // Tambahkan state untuk jadwal afirmasi TK/RA dengan ID 3
  const [jadwalAfirmasiTK, setJadwalAfirmasiTK] = useState({
    tanggal_mulai: null,
    tanggal_selesai: null,
    id_jadwal_pendaftaran: null,
    status: null,
    event: null
  });

  // Tambahkan state untuk jadwal afirmasi SD/MI dengan ID 12
  const [jadwalAfirmasiSD, setJadwalAfirmasiSD] = useState({
    tanggal_mulai: null,
    tanggal_selesai: null,
    id_jadwal_pendaftaran: null,
    status: null,
    event: null
  });

  // Tambahkan state untuk jadwal reguler dengan ID 26
  const [jadwalReguler, setJadwalReguler] = useState({
    tanggal_mulai: null,
    tanggal_selesai: null,
    id_jadwal_pendaftaran: null,
    status: null,
    event: null
  });

  // State untuk dialog pesan jadwal berakhir
  const [showJadwalExpiredDialog, setShowJadwalExpiredDialog] = useState(false);
  const [expiredJalurMessage, setExpiredJalurMessage] = useState('');
  const [showJalurExpiredDialog, setShowJalurExpiredDialog] = useState(false);
  const [jalurExpiredName, setJalurExpiredName] = useState('');

  /**
* Fungsi untuk mengecek status jadwal
*/
  const checkJadwalStatus = async () => {
    try {
      console.log('Memeriksa status jadwal pendaftaran...');
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/jadwal-pendaftaran`);

      if (response.data && response.data.data) {
        console.log('Data jadwal pendaftaran:', response.data.data);

        // Cari jadwal dengan ID 1 (Pendaftaran PPDB jalur domisili jenjang SD)
        const jadwalDomisiliSDData = response.data.data.find(item => item.id_jadwal_pendaftaran === 1);

        if (jadwalDomisiliSDData) {
          // Simpan data jadwal ke state tanpa mengubah status
          setJadwalDomisiliSD({
            tanggal_mulai: jadwalDomisiliSDData.tanggal_mulai,
            tanggal_selesai: jadwalDomisiliSDData.tanggal_selesai,
            id_jadwal_pendaftaran: jadwalDomisiliSDData.id_jadwal_pendaftaran,
            status: jadwalDomisiliSDData.status, // Gunakan status asli dari database
            event: jadwalDomisiliSDData.event
          });
          console.log('Jadwal pendaftaran Domisili SD (ID 1) ditemukan:', jadwalDomisiliSDData);
        } else {
          console.error('Jadwal Domisili SD dengan ID 1 tidak ditemukan');
        }

        // Cari jadwal dengan ID 9 (Pendaftaran PPDB jalur domisili jenjang SMP)
        const jadwalDomisiliSMPData = response.data.data.find(item => item.id_jadwal_pendaftaran === 9);

        if (jadwalDomisiliSMPData) {
          // Simpan data jadwal ke state tanpa mengubah status
          setJadwalDomisiliSMP({
            tanggal_mulai: jadwalDomisiliSMPData.tanggal_mulai,
            tanggal_selesai: jadwalDomisiliSMPData.tanggal_selesai,
            id_jadwal_pendaftaran: jadwalDomisiliSMPData.id_jadwal_pendaftaran,
            status: jadwalDomisiliSMPData.status, // Gunakan status asli dari database
            event: jadwalDomisiliSMPData.event
          });
          console.log('Jadwal pendaftaran Domisili SMP (ID 9) ditemukan:', jadwalDomisiliSMPData);
        } else {
          console.error('Jadwal Domisili SMP dengan ID 9 tidak ditemukan');
        }

        // Cari jadwal dengan ID 15 (Pendaftaran PPDB jalur prestasi jenjang SMP)
        const jadwalPrestasiSMPData = response.data.data.find(item => item.id_jadwal_pendaftaran === 15);

        if (jadwalPrestasiSMPData) {
          // Simpan data jadwal ke state tanpa mengubah status
          setJadwalPrestasiSMP({
            tanggal_mulai: jadwalPrestasiSMPData.tanggal_mulai,
            tanggal_selesai: jadwalPrestasiSMPData.tanggal_selesai,
            id_jadwal_pendaftaran: jadwalPrestasiSMPData.id_jadwal_pendaftaran,
            status: jadwalPrestasiSMPData.status, // Gunakan status asli dari database
            event: jadwalPrestasiSMPData.event
          });
          console.log('Jadwal pendaftaran Prestasi SMP (ID 15) ditemukan:', jadwalPrestasiSMPData);
        } else {
          console.error('Jadwal Prestasi SMP dengan ID 15 tidak ditemukan');
        }

        // Cari jadwal dengan ID 6 (Pendaftaran Jalur Perpindahan Orang Tua (Mutasi) Tingkat SD)
        const jadwalMutasiTKData = response.data.data.find(item => item.id_jadwal_pendaftaran === 6);

        if (jadwalMutasiTKData) {
          // Simpan data jadwal ke state
          setJadwalMutasiTK({
            tanggal_mulai: jadwalMutasiTKData.tanggal_mulai,
            tanggal_selesai: jadwalMutasiTKData.tanggal_selesai,
            id_jadwal_pendaftaran: jadwalMutasiTKData.id_jadwal_pendaftaran,
            status: jadwalMutasiTKData.status,
            event: jadwalMutasiTKData.event
          });
          console.log('Jadwal pendaftaran Mutasi TK/RA (ID 6) ditemukan:', jadwalMutasiTKData);
        } else {
          console.error('Jadwal Mutasi TK/RA dengan ID 6 tidak ditemukan');
        }

        // Cari jadwal dengan ID 18 (Pendaftaran Jalur Perpindahan Orang Tua (Mutasi) Tingkat SMP)
        const jadwalMutasiSDData = response.data.data.find(item => item.id_jadwal_pendaftaran === 18);

        if (jadwalMutasiSDData) {
          // Simpan data jadwal ke state
          setJadwalMutasiSD({
            tanggal_mulai: jadwalMutasiSDData.tanggal_mulai,
            tanggal_selesai: jadwalMutasiSDData.tanggal_selesai,
            id_jadwal_pendaftaran: jadwalMutasiSDData.id_jadwal_pendaftaran,
            status: jadwalMutasiSDData.status,
            event: jadwalMutasiSDData.event
          });
          console.log('Jadwal pendaftaran Mutasi SD/MI (ID 18) ditemukan:', jadwalMutasiSDData);
        } else {
          console.error('Jadwal Mutasi SD/MI dengan ID 18 tidak ditemukan');
        }

        // Cari jadwal dengan ID 3 (Pendaftaran Jalur Afirmasi Tingkat SD)
        const jadwalAfirmasiTKData = response.data.data.find(item => item.id_jadwal_pendaftaran === 3);

        if (jadwalAfirmasiTKData) {
          // Simpan data jadwal ke state
          setJadwalAfirmasiTK({
            tanggal_mulai: jadwalAfirmasiTKData.tanggal_mulai,
            tanggal_selesai: jadwalAfirmasiTKData.tanggal_selesai,
            id_jadwal_pendaftaran: jadwalAfirmasiTKData.id_jadwal_pendaftaran,
            status: jadwalAfirmasiTKData.status,
            event: jadwalAfirmasiTKData.event
          });
          console.log('Jadwal pendaftaran Afirmasi TK/RA (ID 3) ditemukan:', jadwalAfirmasiTKData);
        } else {
          console.error('Jadwal Afirmasi TK/RA dengan ID 3 tidak ditemukan');
        }

        // Cari jadwal dengan ID 12 (Pendaftaran Jalur Afirmasi Tingkat SMP)
        const jadwalAfirmasiSDData = response.data.data.find(item => item.id_jadwal_pendaftaran === 12);

        if (jadwalAfirmasiSDData) {
          // Simpan data jadwal ke state
          setJadwalAfirmasiSD({
            tanggal_mulai: jadwalAfirmasiSDData.tanggal_mulai,
            tanggal_selesai: jadwalAfirmasiSDData.tanggal_selesai,
            id_jadwal_pendaftaran: jadwalAfirmasiSDData.id_jadwal_pendaftaran,
            status: jadwalAfirmasiSDData.status,
            event: jadwalAfirmasiSDData.event
          });
          console.log('Jadwal pendaftaran Afirmasi SD/MI (ID 12) ditemukan:', jadwalAfirmasiSDData);
        } else {
          console.error('Jadwal Afirmasi SD/MI dengan ID 12 tidak ditemukan');
        }

        // Cari jadwal dengan ID 26 (Pendaftaran PPDB Jalur Reguler TK/SD/SMP)
        const jadwalRegulerData = response.data.data.find(item => item.id_jadwal_pendaftaran === 26);

        if (jadwalRegulerData) {
          // Simpan data jadwal ke state
          setJadwalReguler({
            tanggal_mulai: jadwalRegulerData.tanggal_mulai,
            tanggal_selesai: jadwalRegulerData.tanggal_selesai,
            id_jadwal_pendaftaran: jadwalRegulerData.id_jadwal_pendaftaran,
            status: jadwalRegulerData.status,
            event: jadwalRegulerData.event
          });
          console.log('Jadwal pendaftaran Reguler (ID 26) ditemukan:', jadwalRegulerData);
        } else {
          console.error('Jadwal Reguler dengan ID 26 tidak ditemukan');
        }

        // Jika jadwal belum aktif dan jalur pendaftaran saat ini adalah domisili,
        // otomatis ubah ke jalur lain berdasarkan tipe sekolah yang dipilih
        const currentTime = moment();

        // Cek untuk TK/RA (112, 122) dengan jadwal domisili SD (ID 1)
        if ((selectedTipeSekolah === '112' || selectedTipeSekolah === '122') &&
          jadwalDomisiliSDData &&
          formData.jalur_pendaftaran === 'domisili') {

          const endTimeSD = moment(jadwalDomisiliSDData.tanggal_selesai);
          if (currentTime.isAfter(endTimeSD) || jadwalDomisiliSDData.status !== 1) {
            console.log('Jadwal domisili SD belum aktif, mengubah jalur pendaftaran...');
            setFormData(prev => ({
              ...prev,
              jalur_pendaftaran: 'prestasi' // Ubah ke jalur prestasi
            }));
          }
        }

        // Cek untuk SD/MI (211, 212, 221, 222) dengan jadwal domisili SMP (ID 9)
        if ((['211', '212', '221', '222'].includes(selectedTipeSekolah)) &&
          jadwalDomisiliSMPData &&
          formData.jalur_pendaftaran === 'domisili') {

          const endTimeSMP = moment(jadwalDomisiliSMPData.tanggal_selesai);
          if (currentTime.isAfter(endTimeSMP) || jadwalDomisiliSMPData.status !== 1) {
            console.log('Jadwal domisili SMP belum aktif, mengubah jalur pendaftaran...');
            setFormData(prev => ({
              ...prev,
              jalur_pendaftaran: 'prestasi' // Ubah ke jalur prestasi
            }));
          }
        }

        // Cek untuk SMP (112, 122, 211, 212, 221, 222) dengan jadwal prestasi SMP (ID 15)
        if ((['112', '122', '211', '212', '221', '222'].includes(selectedTipeSekolah)) &&
          jadwalPrestasiSMPData &&
          formData.jalur_pendaftaran === 'prestasi') {

          const endTimePrestasiSMP = moment(jadwalPrestasiSMPData.tanggal_selesai);
          if (currentTime.isAfter(endTimePrestasiSMP) || jadwalPrestasiSMPData.status !== 1) {
            console.log('Jadwal prestasi SMP belum aktif, mengubah jalur pendaftaran...');
            setFormData(prev => ({
              ...prev,
              jalur_pendaftaran: 'mutasi' // Ubah ke jalur mutasi
            }));
          }
        }
      }

      // Cek jadwal untuk TK/RA
      const responseTK = await axios.get(`${import.meta.env.VITE_API_URL}/jadwal-pendaftaran/jadwal-sistem/1`);
      const { tanggal_mulai, tanggal_selesai } = responseTK.data.data.jadwal;

      // Cek jadwal untuk SD/MI
      const responseSD = await axios.get(`${import.meta.env.VITE_API_URL}/jadwal-pendaftaran/jadwal-sistem/9`);
      const { tanggal_mulai: mulaiSD, tanggal_selesai: selesaiSD } = responseSD.data.data.jadwal;
      setJadwalSDData({ tanggal_mulai: mulaiSD, tanggal_selesai: selesaiSD });
    } catch (error) {
      console.error('Error checking jadwal status:', error);
    }
  };


  // Efek untuk mengambil data tipe sekolah
  useEffect(() => {
    const fetchTipeSekolah = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/tipe-sekolah`);
        // Filter hanya tipe sekolah TK, SDN, dan SDS
        const filteredTipeSekolah = response.data.data.filter(tipe =>
          ['112', '122', '211', '212', '221', '222'].includes(tipe.id_tipe_sekolah.toString())
        ).map(tipe => ({
          value: tipe.id_tipe_sekolah.toString(),
          label: tipe.slug
        }));
        setTipeSekolahOptions(filteredTipeSekolah);
      } catch (error) {
        console.error('Error fetching tipe sekolah:', error);
        toast.error('Gagal mengambil data tipe sekolah');
      }
    };

    fetchTipeSekolah();
  }, []);

  // Fungsi untuk mengambil data sekolah asal
  const fetchSekolahAsal = async () => {
    try {
      // Jika tipe sekolah adalah Pra Sekolah (ID 111), tidak perlu fetch data
      if (selectedTipeSekolah === "111" || selectedTipeSekolah === 111) {
        console.log('Tipe sekolah adalah Pra Sekolah, tidak perlu fetch data sekolah asal');
        setSekolahOptions([]);
        return;
      }

      // Pastikan selectedTipeSekolah tidak kosong dan bukan 111
      if (!selectedTipeSekolah || selectedTipeSekolah === "" || String(selectedTipeSekolah) === "111") {
        console.log('Tipe sekolah tidak valid atau Pra Sekolah, tidak melakukan fetch');
        setSekolahOptions([]);
        return;
      }

      console.log('Fetching sekolah asal for tipe:', selectedTipeSekolah);
      // Pastikan selectedTipeSekolah bukan 111 sebelum melakukan request
      if (String(selectedTipeSekolah) !== "111" && selectedTipeSekolah !== 111) {
        console.log("line 418 sekolah/type:", selectedTipeSekolah);
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/sekolah/tipe/${selectedTipeSekolah}`);

        if (response.data && Array.isArray(response.data)) {
          const options = response.data.map(sekolah => ({
            value: sekolah.id_sekolah.toString(),
            label: sekolah.nama || sekolah.nama_sekolah
          }));

          console.log('Sekolah options:', options);
          setSekolahOptions(options);
        } else {
          console.log('Data sekolah bukan array atau kosong');
          setSekolahOptions([]);
        }
      } else {
        console.log('Mencegah request ke /sekolah/tipe/111');
        setSekolahOptions([]);
      }
    } catch (error) {
      console.error('Error fetching sekolah asal:', error);
      setSekolahOptions([]);
    }
  };

  // Efek untuk memanggil checkJadwalStatus saat komponen dimuat
  useEffect(() => {
    console.log('Memanggil checkJadwalStatus saat komponen dimuat');
    checkJadwalStatus();
  }, []); // Empty dependency array means this runs once on mount

  // Efek untuk memperbarui data sekolah saat tipe sekolah berubah
  useEffect(() => {
    // Jika tipe sekolah adalah Pra Sekolah, tidak perlu fetch data
    if (selectedTipeSekolah === "111" || selectedTipeSekolah === 111) {
      console.log('Pra Sekolah dipilih, tidak perlu fetch data sekolah asal');
      setSekolahOptions([]);
      return;
    }

    if (selectedTipeSekolah) {
      fetchSekolahAsal();
    }
  }, [selectedTipeSekolah]);

  // Efek untuk set tipe sekolah awal dari data pendaftaran
  useEffect(() => {
    if (formData.id_tipe_sekolah_asal) {
      setSelectedTipeSekolah(formData.id_tipe_sekolah_asal);
    }
  }, [formData.id_tipe_sekolah_asal]);

  // Fungsi untuk memperbarui daftar sekolah tujuan berdasarkan tipe sekolah asal dan jalur pendaftaran
  const updateSekolahTujuan = async (tipeSekolahAsal, jalurPendaftaran) => {
    console.log('%c[updateSekolahTujuan] Memperbarui daftar sekolah tujuan', 'background: #444; color: #0f0; font-size: 12px;');
    console.log('Tipe Sekolah Asal:', tipeSekolahAsal);
    console.log('Jalur Pendaftaran:', jalurPendaftaran);

    // Reset daftar sekolah terdekat
    setNearbySchools([]);

    // Pastikan tipeSekolahAsal adalah string
    tipeSekolahAsal = String(tipeSekolahAsal);
    // Pastikan jalurPendaftaran adalah lowercase
    jalurPendaftaran = jalurPendaftaran.toLowerCase();

    console.log('%c[updateSekolahTujuan] Nilai yang digunakan:', 'background: #444; color: #0f0; font-size: 12px;');
    console.log('Tipe Sekolah Asal (setelah konversi):', tipeSekolahAsal);
    console.log('Jalur Pendaftaran (setelah konversi):', jalurPendaftaran);

    // Penanganan khusus untuk TK/RA dengan jalur mutasi
    if (['112', '122'].includes(tipeSekolahAsal) && jalurPendaftaran === 'mutasi') {
      console.log('%c[updateSekolahTujuan] PENANGANAN KHUSUS: TK/RA + Mutasi → Tampilkan SD', 'background: #444; color: #f00; font-size: 12px;');

      try {
        // Ambil data SD (SDN dan SDS)
        const tipeSekolahTujuan = ['211', '212']; // SDN, SDS
        let allSchools = [];

        for (const tipeId of tipeSekolahTujuan) {
          console.log("line 498 sekolah/type:", tipeId);
          const response = await axios.get(`${import.meta.env.VITE_API_URL}/sekolah/tipe/${tipeId}`);
          if (response.data && response.data.length > 0) {
            const schoolsWithDistance = response.data.map(school => {
              const schoolLat = parseFloat(school.latitude) || 0;
              const schoolLng = parseFloat(school.longitude) || 0;
              const userLat = coordinates?.lat || formData.latitude || 0;
              const userLng = coordinates?.lng || formData.longitude || 0;
              const distance = calculateDistance(userLat, userLng, schoolLat, schoolLng);
              return {
                id: parseInt(school.id_sekolah),
                name: school.nama,
                distance: distance
              };
            });
            allSchools = [...allSchools, ...schoolsWithDistance];
          }
        }

        if (allSchools.length > 0) {
          allSchools.sort((a, b) => a.distance - b.distance);
          setNearbySchools(allSchools.slice(0, 10));
          console.log('%c[updateSekolahTujuan] Berhasil menampilkan SD untuk TK/RA + Mutasi', 'background: #444; color: #f00; font-size: 12px;');
          console.log('Sekolah yang ditampilkan:', allSchools.slice(0, 10));
        } else {
          toast.warning('Tidak ada SD yang ditemukan di sekitar lokasi Anda');
        }
      } catch (error) {
        console.error('Error fetching SD schools:', error);
        toast.error('Terjadi kesalahan saat mengambil data sekolah');
      }
      return;
    }

    // Penanganan khusus untuk TK/RA dengan jalur afirmasi
    if (['112', '122'].includes(tipeSekolahAsal) && jalurPendaftaran === 'afirmasi') {
      console.log('%c[updateSekolahTujuan] PENANGANAN KHUSUS: TK/RA + Afirmasi → Tampilkan SD', 'background: #444; color: #f00; font-size: 12px;');

      try {
        // Ambil data SD (SDN dan SDS)
        const tipeSekolahTujuan = ['211', '212']; // SDN, SDS
        let allSchools = [];

        for (const tipeId of tipeSekolahTujuan) {
          console.log("line 542 sekolah/type:", tipeId);
          const response = await axios.get(`${import.meta.env.VITE_API_URL}/sekolah/tipe/${tipeId}`);
          if (response.data && response.data.length > 0) {
            const schoolsWithDistance = response.data.map(school => {
              const schoolLat = parseFloat(school.latitude) || 0;
              const schoolLng = parseFloat(school.longitude) || 0;
              const userLat = coordinates?.lat || formData.latitude || 0;
              const userLng = coordinates?.lng || formData.longitude || 0;
              const distance = calculateDistance(userLat, userLng, schoolLat, schoolLng);
              return {
                id: parseInt(school.id_sekolah),
                name: school.nama,
                distance: distance
              };
            });
            allSchools = [...allSchools, ...schoolsWithDistance];
          }
        }

        if (allSchools.length > 0) {
          allSchools.sort((a, b) => a.distance - b.distance);
          setNearbySchools(allSchools.slice(0, 10));
          console.log('%c[updateSekolahTujuan] Berhasil menampilkan SD untuk TK/RA + Afirmasi', 'background: #444; color: #f00; font-size: 12px;');
          console.log('Sekolah yang ditampilkan:', allSchools.slice(0, 10));
        } else {
          toast.warning('Tidak ada SD yang ditemukan di sekitar lokasi Anda');
        }
      } catch (error) {
        console.error('Error fetching SD schools:', error);
        toast.error('Terjadi kesalahan saat mengambil data sekolah');
      }
      return;
    }

    // Penanganan khusus untuk SD/MI dengan jalur afirmasi
    if (['211', '212', '221', '222'].includes(tipeSekolahAsal) && jalurPendaftaran === 'afirmasi') {
      console.log('%c[updateSekolahTujuan] PENANGANAN KHUSUS: SD/MI + Afirmasi → Tampilkan SMP', 'background: #444; color: #f00; font-size: 12px;');

      try {
        // Ambil data SMP (SMPN dan SMPS)
        const tipeSekolahTujuan = ['311', '312']; // SMPN, SMPS
        let allSchools = [];

        for (const tipeId of tipeSekolahTujuan) {
          console.log("line 586 sekolah/type:", tipeId);
          const response = await axios.get(`${import.meta.env.VITE_API_URL}/sekolah/tipe/${tipeId}`);
          if (response.data && response.data.length > 0) {
            const schoolsWithDistance = response.data.map(school => {
              const schoolLat = parseFloat(school.latitude) || 0;
              const schoolLng = parseFloat(school.longitude) || 0;
              const userLat = coordinates?.lat || formData.latitude || 0;
              const userLng = coordinates?.lng || formData.longitude || 0;
              const distance = calculateDistance(userLat, userLng, schoolLat, schoolLng);
              return {
                id: parseInt(school.id_sekolah),
                name: school.nama,
                distance: distance
              };
            });
            allSchools = [...allSchools, ...schoolsWithDistance];
          }
        }

        if (allSchools.length > 0) {
          allSchools.sort((a, b) => a.distance - b.distance);
          setNearbySchools(allSchools.slice(0, 10));
          console.log('%c[updateSekolahTujuan] Berhasil menampilkan SMP untuk SD/MI + Afirmasi', 'background: #444; color: #f00; font-size: 12px;');
          console.log('Sekolah yang ditampilkan:', allSchools.slice(0, 10));
        } else {
          toast.warning('Tidak ada SMP yang ditemukan di sekitar lokasi Anda');
        }
      } catch (error) {
        console.error('Error fetching SMP schools:', error);
        toast.error('Terjadi kesalahan saat mengambil data sekolah');
      }
      return;
    }

    // Jika tipe sekolah asal adalah Pra Sekolah, tampilkan hanya TK dan RA
    if (tipeSekolahAsal === '111') {
      console.log('%c[updateSekolahTujuan] MATCH: Pra Sekolah → Tampilkan TK dan RA', 'background: #444; color: #0f0; font-size: 12px;');
      const tipeSekolahTujuan = ['112', '122']; // TK dan RA saja
      let allSchools = [];

      try {
        for (const tipeId of tipeSekolahTujuan) {
          console.log("line 628 sekolah/type:", tipeId);
          const response = await axios.get(`${import.meta.env.VITE_API_URL}/sekolah/tipe/${tipeId}`);
          if (response.data && response.data.length > 0) {
            const schoolsWithDistance = response.data.map(school => {
              const schoolLat = parseFloat(school.latitude) || 0;
              const schoolLng = parseFloat(school.longitude) || 0;
              const userLat = coordinates?.lat || formData.latitude || 0;
              const userLng = coordinates?.lng || formData.longitude || 0;
              const distance = calculateDistance(userLat, userLng, schoolLat, schoolLng);
              return {
                id: parseInt(school.id_sekolah),
                name: school.nama,
                tipe: tipeId === '112' ? 'TK' : 'RA',
                distance: distance
              };
            });
            allSchools = [...allSchools, ...schoolsWithDistance];
          }
        }

        if (allSchools.length > 0) {
          allSchools.sort((a, b) => a.distance - b.distance);
          setNearbySchools(allSchools.slice(0, 10));
        } else {
          toast.warning('Tidak ada TK atau RA yang ditemukan di sekitar lokasi Anda');
        }
      } catch (error) {
        console.error('Error fetching TK/RA schools:', error);
        toast.error('Terjadi kesalahan saat mengambil data sekolah');
      }
      return;
    }

    // Jika asal TK/RA dan jalur domisili atau mutasi, tampilkan SD saja
    if ((['112', '122'].includes(tipeSekolahAsal)) && (jalurPendaftaran.toLowerCase() === 'domisili' || jalurPendaftaran.toLowerCase() === 'mutasi')) {
      console.log('%c[updateSekolahTujuan] MATCH: TK/RA + Domisili/Mutasi → Tampilkan SD', 'background: #444; color: #0f0; font-size: 12px;');
      const tipeSekolahTujuan = ['211', '212']; // SDN, SDS saja
      let allSchools = [];

      try {
        for (const tipeId of tipeSekolahTujuan) {
          console.log("line 669 sekolah/type:", tipeId);
          const response = await axios.get(`${import.meta.env.VITE_API_URL}/sekolah/tipe/${tipeId}`);
          if (response.data && response.data.length > 0) {
            const schoolsWithDistance = response.data.map(school => {
              const schoolLat = parseFloat(school.latitude) || 0;
              const schoolLng = parseFloat(school.longitude) || 0;
              const userLat = coordinates?.lat || formData.latitude || 0;
              const userLng = coordinates?.lng || formData.longitude || 0;
              const distance = calculateDistance(userLat, userLng, schoolLat, schoolLng);
              return {
                id: parseInt(school.id_sekolah),
                name: school.nama,
                tipe: tipeId === '211' ? 'SDN' : 'SDS',
                distance: distance
              };
            });
            allSchools = [...allSchools, ...schoolsWithDistance];
          }
        }

        if (allSchools.length > 0) {
          allSchools.sort((a, b) => a.distance - b.distance);
          setNearbySchools(allSchools.slice(0, 10));
        } else {
          toast.warning('Tidak ada SD yang ditemukan di sekitar lokasi Anda');
        }
      } catch (error) {
        console.error('Error fetching SD schools:', error);
        // toast.error('Terjadi kesalahan saat mengambil data sekolah');
      }
      return;
    }

    // Jika asal SD/MI dan jalur domisili atau mutasi, tampilkan SMP saja
    if ((['211', '212', '221', '222'].includes(tipeSekolahAsal)) && (jalurPendaftaran.toLowerCase() === 'domisili' || jalurPendaftaran.toLowerCase() === 'mutasi')) {
      console.log('%c[updateSekolahTujuan] MATCH: SD/MI + Domisili/Mutasi → Tampilkan SMP', 'background: #444; color: #0f0; font-size: 12px;');
      const tipeSekolahTujuan = ['311', '312']; // SMPN, SMPS saja
      let allSchools = [];

      try {
        for (const tipeId of tipeSekolahTujuan) {
          console.log("line 710 sekolah/type:", tipeId);
          const response = await axios.get(`${import.meta.env.VITE_API_URL}/sekolah/tipe/${tipeId}`);
          if (response.data && response.data.length > 0) {
            const schoolsWithDistance = response.data.map(school => {
              const schoolLat = parseFloat(school.latitude) || 0;
              const schoolLng = parseFloat(school.longitude) || 0;
              const userLat = coordinates?.lat || formData.latitude || 0;
              const userLng = coordinates?.lng || formData.longitude || 0;
              const distance = calculateDistance(userLat, userLng, schoolLat, schoolLng);
              return {
                id: parseInt(school.id_sekolah),
                name: school.nama,
                tipe: tipeId === '311' ? 'SMPN' : 'SMPS',
                distance: distance
              };
            });
            allSchools = [...allSchools, ...schoolsWithDistance];
          }
        }

        if (allSchools.length > 0) {
          allSchools.sort((a, b) => a.distance - b.distance);
          setNearbySchools(allSchools.slice(0, 10));
        } else {
          toast.warning('Tidak ada SMP yang ditemukan di sekitar lokasi Anda');
        }
      } catch (error) {
        console.error('Error fetching SMP schools:', error);
        toast.error('Terjadi kesalahan saat mengambil data sekolah');
      }
      return;
    }

    // Jika asal SMP/MTs dan jalur domisili, tidak menampilkan pilihan sekolah
    if ((['311', '312', '321', '322'].includes(tipeSekolahAsal)) && jalurPendaftaran.toLowerCase() === 'domisili') {
      console.log('%c[updateSekolahTujuan] MATCH: SMP/MTs + Domisili → Tidak ada pilihan sekolah', 'background: #444; color: #0f0; font-size: 12px;');
      toast.warning('Untuk tipe sekolah asal SMP/MTs, tidak tersedia pilihan sekolah tujuan');
      return;
    }

    // Default case: panggil fetchSekolahTujuan untuk logika lainnya
    console.log('%c[updateSekolahTujuan] Tidak ada kondisi khusus, menggunakan logika default', 'background: #444; color: #0f0; font-size: 12px;');
    fetchSekolahTujuan();
  };

  // Handler untuk perubahan tipe sekolah
  const handleTipeSekolahChange = async (e) => {
    const selectedValue = e.target.value;
    console.log('%c[handleTipeSekolahChange] Tipe Sekolah Dipilih:', 'background: #333; color: #ff9; font-size: 12px;', selectedValue);

    // Cek apakah yang dipilih adalah Pra Sekolah (ID 111)
    const isPraSekolahSelected = selectedValue === "111" || selectedValue === 111;

    // Reset pilihan sekolah
    setSelectedSchoolIds([]);
    setPilihanSekolah({
      pilihan1: null,
      pilihan2: null,
      pilihan3: null
    });

    // Reset daftar sekolah terdekat untuk memaksa fetch ulang
    setNearbySchools([]);

    // Buat objek untuk update formData
    let formDataUpdate = {
      id_tipe_sekolah_asal: selectedValue,
      id_sekolah_asal: '', // Reset pilihan sekolah
      sekolah_asal: '', // Reset nama sekolah asal
      id_sekolah_tujuan_1: '',
      id_sekolah_tujuan_2: '',
      id_sekolah_tujuan_3: '',
      sekolah_tujuan_manual: ''
    };

    // Reset jalur pendaftaran kecuali untuk Pra Sekolah
    if (!isPraSekolahSelected) {
      formDataUpdate.jalur_pendaftaran = '';
    }

    // Jika Pra Sekolah dipilih, atur jalur pendaftaran ke reguler hanya jika jadwal reguler masih aktif
    if (isPraSekolahSelected) {
      setIsRegularPath(true);

      // Cek status jadwal reguler
      const isRegulerExpired = !jadwalReguler.tanggal_selesai ||
        moment().isAfter(moment(jadwalReguler.tanggal_selesai));

      // Jika jadwal reguler sudah berakhir, jangan set jalur pendaftaran
      if (isRegulerExpired) {
        formDataUpdate.jalur_pendaftaran = '';
        toast.warning('Pendaftaran Jalur Reguler sedang tidak aktif.');
      } else {
        formDataUpdate.jalur_pendaftaran = 'reguler';
      }

      setManualSekolahTujuan('');
      setSekolahOptions([]);
    }

    // Jika TK/RA dipilih, cek jalur pendaftaran saat ini
    if (['112', '122'].includes(selectedValue)) {
      // Jika jalur pendaftaran saat ini adalah prestasi, ubah ke domisili
      if (formData.jalur_pendaftaran === 'prestasi') {
        console.log('%c[handleTipeSekolahChange] TK/RA dipilih, mengubah jalur dari prestasi ke domisili', 'background: #333; color: #ff9; font-size: 12px;');
        formDataUpdate.jalur_pendaftaran = 'domisili';
        toast.info('Jalur prestasi tidak tersedia untuk TK/RA. Jalur pendaftaran diubah ke domisili.');
      }
    }

    // Update state secara berurutan
    setIsPraSekolah(isPraSekolahSelected);
    setSelectedTipeSekolah(selectedValue);

    // Update formData dan tunggu sampai selesai
    await new Promise(resolve => {
      setFormData(prev => {
        const newData = { ...prev, ...formDataUpdate };
        resolve(newData);
        return newData;
      });
    });

    // Log untuk debugging
    console.log('%c[handleTipeSekolahChange] State Diperbarui:', 'background: #333; color: #ff9; font-size: 12px;');
    console.log('isPraSekolah:', isPraSekolahSelected);
    console.log('selectedTipeSekolah:', selectedValue);
    console.log('formData.id_tipe_sekolah_asal:', selectedValue);
    console.log('formData.jalur_pendaftaran:', isPraSekolahSelected ? 'reguler' : formData.jalur_pendaftaran);

    // Panggil updateSekolahTujuan untuk memperbarui daftar sekolah tujuan
    const jalurPendaftaran = isPraSekolahSelected ? 'reguler' : formData.jalur_pendaftaran;

    // Cek apakah ini kasus TK/RA + Mutasi
    const isTKRA = ['112', '122'].includes(String(selectedValue));
    const isMutasi = jalurPendaftaran.toLowerCase() === 'mutasi';

    console.log('%c[handleTipeSekolahChange] Cek kondisi TK/RA + Mutasi:', 'background: #333; color: #ff9; font-size: 12px;');
    console.log('isTKRA:', isTKRA);
    console.log('isMutasi:', isMutasi);

    if (isTKRA && isMutasi) {
      console.log('%c[handleTipeSekolahChange] MATCH: TK/RA + Mutasi → Memanggil handleTKMutasi', 'background: #f00; color: #fff; font-size: 12px;');
      // Panggil fungsi khusus untuk TK/RA + Mutasi
      setTimeout(() => {
        handleTKMutasi();
      }, 100);
    } else {
      // Panggil updateSekolahTujuan untuk kasus lainnya
      updateSekolahTujuan(selectedValue, jalurPendaftaran);
    }
  };

  // Handler untuk perubahan manual tipe sekolah
  const handleManualTipeSekolahChange = (e) => {
    const selectedValue = e.target.value;
    setSelectedManualTipeSekolah(String(selectedValue)); // pastikan string
    setFormData(prev => ({
      ...prev,
      id_tipe_sekolah_asal: String(selectedValue) // pastikan string
    }));
    // Reset pilihan sekolah
    setPilihanSekolah({ pilihan1: null, pilihan2: null, pilihan3: null });
    setSelectedSchoolIds([]);
    // Langsung fetch ulang sekolah tujuan
    fetchSekolahTujuan();
  };

  // Handler untuk perubahan jalur pendaftaran
  // Handler untuk input sekolah asal manual
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Fungsi khusus untuk menangani kasus TK/RA + Mutasi
  const handleTKMutasi = async () => {
    console.log('%c[handleTKMutasi] FUNGSI KHUSUS DIPANGGIL', 'background: #f00; color: #fff; font-size: 14px;');

    // Reset pilihan sekolah
    setSelectedSchoolIds([]);
    setPilihanSekolah({
      pilihan1: null,
      pilihan2: null,
      pilihan3: null
    });

    // Reset daftar sekolah terdekat
    setNearbySchools([]);

    try {
      // Ambil data SD (SDN dan SDS)
      const tipeSekolahTujuan = ['211', '212']; // SDN, SDS
      let allSchools = [];

      for (const tipeId of tipeSekolahTujuan) {
        console.log("line 919 sekolah/type:", tipeId);
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/sekolah/tipe/${tipeId}`);
        if (response.data && response.data.length > 0) {
          const schoolsWithDistance = response.data.map(school => {
            const schoolLat = parseFloat(school.latitude) || 0;
            const schoolLng = parseFloat(school.longitude) || 0;
            const userLat = coordinates?.lat || formData.latitude || 0;
            const userLng = coordinates?.lng || formData.longitude || 0;
            const distance = calculateDistance(userLat, userLng, schoolLat, schoolLng);
            return {
              id: parseInt(school.id_sekolah),
              name: school.nama,
              distance: distance
            };
          });
          allSchools = [...allSchools, ...schoolsWithDistance];
        }
      }

      if (allSchools.length > 0) {
        allSchools.sort((a, b) => a.distance - b.distance);
        setNearbySchools(allSchools.slice(0, 10));
        console.log('%c[handleTKMutasi] Berhasil menampilkan SD untuk TK/RA + Mutasi', 'background: #f00; color: #fff; font-size: 12px;');
        console.log('Sekolah yang ditampilkan:', allSchools.slice(0, 10));
      } else {
        toast.warning('Tidak ada SD yang ditemukan di sekitar lokasi Anda');
      }
    } catch (error) {
      console.error('Error fetching SD schools:', error);
      toast.error('Terjadi kesalahan saat mengambil data sekolah');
    }
  };

  // Fungsi untuk memeriksa apakah jadwal domisili SD sudah berakhir
  const isDomisiliSDJadwalExpired = () => {
    // Untuk debugging
    console.log('Checking jadwal domisili SD:', jadwalDomisiliSD);

    // Jika tidak ada data jadwal, anggap sudah berakhir
    if (!jadwalDomisiliSD.tanggal_mulai || !jadwalDomisiliSD.tanggal_selesai) {
      console.log('Data jadwal domisili SD tidak lengkap');
      return true;
    }

    // Jadwal berakhir jika waktu sekarang sudah melewati tanggal_selesai
    // Berdasarkan data jadwal, jadwal ID 1 berakhir pada 2025-05-12 23:59:00
    const currentTime = moment();
    const endTime = moment(jadwalDomisiliSD.tanggal_selesai);
    const isExpired = currentTime.isAfter(endTime);

    console.log('Jadwal domisili SD - Current time:', currentTime.format('YYYY-MM-DD HH:mm:ss'));
    console.log('Jadwal domisili SD - End time:', endTime.format('YYYY-MM-DD HH:mm:ss'));
    console.log('Jadwal domisili SD - Is expired:', isExpired);

    return isExpired;
  };

  // Fungsi untuk memeriksa apakah jadwal domisili SMP sudah berakhir
  const isDomisiliSMPJadwalExpired = () => {
    // Jika tidak ada data jadwal, anggap sudah berakhir
    if (!jadwalDomisiliSMP.tanggal_mulai || !jadwalDomisiliSMP.tanggal_selesai) {
      return true;
    }

    // Jadwal berakhir jika waktu sekarang sudah melewati tanggal_selesai
    // Berdasarkan data jadwal, jadwal ID 9 berakhir pada 2025-04-12 23:59:00
    // yang berarti sudah berakhir jika dibandingkan dengan tanggal saat ini
    const currentTime = moment();
    const endTime = moment(jadwalDomisiliSMP.tanggal_selesai);
    return currentTime.isAfter(endTime);
  };

  // Fungsi untuk memeriksa apakah jadwal prestasi SMP sudah berakhir
  const isPrestasiSMPJadwalExpired = () => {
    // Jika tidak ada jadwal, anggap sudah berakhir
    if (!jadwalPrestasiSMP.tanggal_mulai || !jadwalPrestasiSMP.tanggal_selesai) {
      return true;
    }

    // Jadwal berakhir jika tanggal sekarang sudah melewati tanggal_selesai
    const currentTime = moment();
    const endTime = moment(jadwalPrestasiSMP.tanggal_selesai);
    return currentTime.isAfter(endTime);
  };

  // Fungsi untuk memeriksa apakah jadwal mutasi TK/RA sudah berakhir
  const isMutasiTKJadwalExpired = () => {
    // Jika tidak ada jadwal, anggap sudah berakhir
    if (!jadwalMutasiTK.tanggal_mulai || !jadwalMutasiTK.tanggal_selesai) {
      return true;
    }

    // Jadwal berakhir jika tanggal sekarang sudah melewati tanggal_selesai
    const currentTime = moment();
    const endTime = moment(jadwalMutasiTK.tanggal_selesai);
    return currentTime.isAfter(endTime);
  };

  // Fungsi untuk memeriksa apakah jadwal mutasi SD/MI sudah berakhir
  const isMutasiSDJadwalExpired = () => {
    // Jika tidak ada jadwal, anggap sudah berakhir
    if (!jadwalMutasiSD.tanggal_mulai || !jadwalMutasiSD.tanggal_selesai) {
      return true;
    }

    // Jadwal berakhir jika tanggal sekarang sudah melewati tanggal_selesai
    const currentTime = moment();
    const endTime = moment(jadwalMutasiSD.tanggal_selesai);
    return currentTime.isAfter(endTime);
  };

  // Fungsi untuk memeriksa apakah jadwal afirmasi TK/RA sudah berakhir
  const isAfirmasiTKJadwalExpired = () => {
    // Jika tidak ada jadwal, anggap sudah berakhir
    if (!jadwalAfirmasiTK.tanggal_mulai || !jadwalAfirmasiTK.tanggal_selesai) {
      return true;
    }

    // Jadwal berakhir jika tanggal sekarang sudah melewati tanggal_selesai
    const currentTime = moment();
    const endTime = moment(jadwalAfirmasiTK.tanggal_selesai);
    return currentTime.isAfter(endTime);
  };

  // Fungsi untuk memeriksa apakah jadwal afirmasi SD/MI sudah berakhir
  const isAfirmasiSDJadwalExpired = () => {
    // Jika tidak ada jadwal, anggap sudah berakhir
    if (!jadwalAfirmasiSD.tanggal_mulai || !jadwalAfirmasiSD.tanggal_selesai) {
      return true;
    }

    // Jadwal berakhir jika tanggal sekarang sudah melewati tanggal_selesai
    const currentTime = moment();
    const endTime = moment(jadwalAfirmasiSD.tanggal_selesai);
    return currentTime.isAfter(endTime);
  };

  // Fungsi untuk memeriksa apakah jadwal reguler sudah berakhir
  const isRegulerJadwalExpired = () => {
    // Jika tidak ada jadwal, anggap sudah berakhir
    if (!jadwalReguler.tanggal_mulai || !jadwalReguler.tanggal_selesai) {
      return true;
    }

    // Jadwal berakhir jika tanggal sekarang sudah melewati tanggal_selesai
    const currentTime = moment();
    const endTime = moment(jadwalReguler.tanggal_selesai);
    return currentTime.isAfter(endTime);
  };

  const handleJalurPendaftaranChange = async (e) => {
    const selectedValue = e.target.value;
    console.log('%c[handleJalurPendaftaranChange] Jalur Dipilih:', 'background: #333; color: #9ff; font-size: 12px;', selectedValue);
    const isRegular = selectedValue === 'reguler';

    // Reset pilihan sekolah tujuan
    setSelectedSchoolIds([]);
    setPilihanSekolah({
      pilihan1: null,
      pilihan2: null,
      pilihan3: null
    });

    // Reset daftar sekolah terdekat
    setNearbySchools([]);

    // Buat objek untuk update formData
    let formDataUpdate = {
      jalur_pendaftaran: selectedValue,
      id_sekolah_tujuan_1: '',
      id_sekolah_tujuan_2: '',
      id_sekolah_tujuan_3: ''
    };

    // Jika beralih dari reguler ke non-reguler dan sebelumnya memilih Pra Sekolah,
    // reset pilihan sekolah asal dan tujuan
    if (!isRegular && isPraSekolah) {
      formDataUpdate.id_tipe_sekolah_asal = '';
      formDataUpdate.id_sekolah_asal = '';
      formDataUpdate.sekolah_asal = '';
      setManualSekolahTujuan('');
      setIsPraSekolah(false);
    }

    // Update state secara berurutan
    setIsRegularPath(isRegular);

    // Update formData dan tunggu sampai selesai
    await new Promise(resolve => {
      setFormData(prev => {
        const newData = { ...prev, ...formDataUpdate };
        resolve(newData);
        return newData;
      });
    });

    // Cek apakah ini kasus TK/RA + Mutasi
    const tipeSekolahAsal = formData.id_tipe_sekolah_asal || selectedTipeSekolah || selectedManualTipeSekolah || '';
    const isTKRA = ['112', '122'].includes(String(tipeSekolahAsal));
    const isSDMIS = ['211', '212', '221', '222'].includes(String(tipeSekolahAsal));
    const isMutasi = selectedValue.toLowerCase() === 'mutasi';
    const isDomisili = selectedValue.toLowerCase() === 'domisili';

    // Jika jalur domisili dipilih, periksa status jadwal berdasarkan tipe sekolah
    if (isDomisili) {
      if (isTKRA) {
        // Jika TK/RA, periksa jadwal domisili SD (ID 1)
        if (isDomisiliSDJadwalExpired()) {
          toast.warning(`Pendaftaran jalur domisili untuk TK/RA sudah tidak aktif. Silakan pilih jalur lain.`);
          return;
        }
      } else if (isSDMIS) {
        // Jika SD/MI, periksa jadwal domisili SMP (ID 9)
        if (isDomisiliSMPJadwalExpired()) {
          toast.warning(`Pendaftaran jalur domisili untuk SD/MI sudah tidak aktif. Silakan pilih jalur lain.`);
          return;
        }
      }
    }

    if (isTKRA && isMutasi) {
      // Panggil fungsi khusus untuk TK/RA + Mutasi
      setTimeout(() => {
        handleTKMutasi();
      }, 100);
    } else {
      // Panggil updateSekolahTujuan untuk kasus lainnya
      setTimeout(() => {
        updateSekolahTujuan(tipeSekolahAsal, selectedValue);
      }, 100);
    }
  };

  // Handler untuk pilihan sekolah dari dropdown
  const handleSekolahSelect = (e) => {
    const selectedValue = e.target.value;
    console.log('Selected sekolah ID:', selectedValue);

    // Cari nama sekolah berdasarkan ID
    const selectedSekolah = sekolahOptions.find(option => option.value === parseInt(selectedValue));
    console.log('Selected sekolah object:', selectedSekolah);

    if (selectedSekolah) {
      setFormData(prev => ({
        ...prev,
        id_sekolah_asal: selectedValue,
        sekolah_asal: selectedSekolah.label
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        id_sekolah_asal: selectedValue,
        sekolah_asal: ''
      }));
    }
  };

  // Handler untuk checkbox sekolah tidak ada di daftar
  const handleCheckboxChange = (e) => {
    const isChecked = e.target.checked;
    setIsCheckboxChecked(isChecked);

    if (isChecked) {
      // Reset pilihan sekolah jika checkbox dicentang
      setFormData(prev => ({
        ...prev,
        id_sekolah_asal: null
      }));
      setSearchSekolah('');
    } else {
      // Reset input manual jika checkbox tidak dicentang
      setFormData(prev => ({
        ...prev,
        sekolah_asal: ''
      }));
    }
  };

  // Fungsi untuk mengambil data sekolah tujuan
  const fetchSekolahTujuan = async () => {
    try {
      // Ambil tipe sekolah asal dan jalur pendaftaran dari state/form
      const tipeSekolahAsal = String(formData.id_tipe_sekolah_asal || selectedTipeSekolah || selectedManualTipeSekolah || '');
      const jalurPendaftaran = formData.jalur_pendaftaran || '';

      // Debug: pastikan tipe dan jalur benar
      console.log('%c[fetchSekolahTujuan] DETAIL DEBUG', 'background: #222; color: #bada55; font-size: 12px;');
      console.log('Tipe Sekolah Asal:', tipeSekolahAsal);
      console.log('Jalur Pendaftaran:', jalurPendaftaran);

      // Reset daftar sekolah sebelum mengambil yang baru
      setNearbySchools([]);

      // PENANGANAN KHUSUS: TK/RA + Mutasi
      if (['112', '122'].includes(tipeSekolahAsal) && jalurPendaftaran.toLowerCase() === 'mutasi') {
        console.log('%c[fetchSekolahTujuan] PENANGANAN KHUSUS: TK/RA + Mutasi', 'background: #f00; color: #fff; font-size: 14px;');

        try {
          // Ambil data SD (SDN dan SDS)
          const tipeSekolahTujuanSD = ['211', '212']; // SDN, SDS
          let allSchools = [];

          for (const tipeId of tipeSekolahTujuanSD) {
            console.log("line 1212 sekolah/type:", tipeId);
            const response = await axios.get(`${import.meta.env.VITE_API_URL}/sekolah/tipe/${tipeId}`);
            if (response.data && response.data.length > 0) {
              const schoolsWithDistance = response.data.map(school => {
                const schoolLat = parseFloat(school.latitude) || 0;
                const schoolLng = parseFloat(school.longitude) || 0;
                const userLat = coordinates?.lat || formData.latitude || 0;
                const userLng = coordinates?.lng || formData.longitude || 0;
                const distance = calculateDistance(userLat, userLng, schoolLat, schoolLng);

                setFormData(prev => ({
                  ...prev,
                  jarak_sekolah_tujuan_1: school.id_sekolah == formData.id_sekolah_tujuan_1 ? distance : 0,
                  jarak_sekolah_tujuan_2: school.id_sekolah == formData.id_sekolah_tujuan_2 ? distance : 0,
                  jarak_sekolah_tujuan_3: school.id_sekolah == formData.id_sekolah_tujuan_3 ? distance : 0,
                }));

                setFormData

                return {
                  id: parseInt(school.id_sekolah),
                  name: school.nama,
                  distance: distance
                };
              });
              allSchools = [...allSchools, ...schoolsWithDistance];
            }
          }

          if (allSchools.length > 0) {
            allSchools.sort((a, b) => a.distance - b.distance);
            setNearbySchools(allSchools.slice(0, 10));
            console.log('%c[fetchSekolahTujuan] Berhasil menampilkan SD untuk TK/RA + Mutasi', 'background: #f00; color: #fff; font-size: 12px;');
            console.log('Sekolah yang ditampilkan:', allSchools.slice(0, 10));
          } else {
            toast.warning('Tidak ada SD yang ditemukan di sekitar lokasi Anda');
          }
        } catch (error) {
          console.error('Error fetching SD schools:', error);
          toast.error('Terjadi kesalahan saat mengambil data sekolah');
        }
        return;
      }

      // PENANGANAN KHUSUS: TK/RA + Afirmasi
      if (['112', '122'].includes(tipeSekolahAsal) && jalurPendaftaran.toLowerCase() === 'afirmasi') {
        console.log('%c[fetchSekolahTujuan] PENANGANAN KHUSUS: TK/RA + Afirmasi', 'background: #f00; color: #fff; font-size: 14px;');

        try {
          // Ambil data SD (SDN dan SDS)
          const tipeSekolahTujuanSD = ['211', '212']; // SDN, SDS
          let allSchools = [];

          for (const tipeId of tipeSekolahTujuanSD) {
            console.log("line 1256 sekolah/type:", tipeId);
            const response = await axios.get(`${import.meta.env.VITE_API_URL}/sekolah/tipe/${tipeId}`);
            if (response.data && response.data.length > 0) {
              const schoolsWithDistance = response.data.map(school => {
                const schoolLat = parseFloat(school.latitude) || 0;
                const schoolLng = parseFloat(school.longitude) || 0;
                const userLat = coordinates?.lat || formData.latitude || 0;
                const userLng = coordinates?.lng || formData.longitude || 0;
                const distance = calculateDistance(userLat, userLng, schoolLat, schoolLng);

                setFormData(prev => ({
                  ...prev,
                  jarak_sekolah_tujuan_1: school.id_sekolah == formData.id_sekolah_tujuan_1 ? distance : 0,
                  jarak_sekolah_tujuan_2: school.id_sekolah == formData.id_sekolah_tujuan_2 ? distance : 0,
                  jarak_sekolah_tujuan_3: school.id_sekolah == formData.id_sekolah_tujuan_3 ? distance : 0,
                }));

                return {
                  id: parseInt(school.id_sekolah),
                  name: school.nama,
                  distance: distance
                };
              });
              allSchools = [...allSchools, ...schoolsWithDistance];
            }
          }

          if (allSchools.length > 0) {
            allSchools.sort((a, b) => a.distance - b.distance);
            setNearbySchools(allSchools.slice(0, 10));
            console.log('%c[fetchSekolahTujuan] Berhasil menampilkan SD untuk TK/RA + Afirmasi', 'background: #f00; color: #fff; font-size: 12px;');
            console.log('Sekolah yang ditampilkan:', allSchools.slice(0, 10));
          } else {
            toast.warning('Tidak ada SD yang ditemukan di sekitar lokasi Anda');
          }
        } catch (error) {
          console.error('Error fetching SD schools:', error);
          toast.error('Terjadi kesalahan saat mengambil data sekolah');
        }
        return;
      }

      // PENANGANAN KHUSUS: SD/MI + Afirmasi
      if (['211', '212', '221', '222'].includes(tipeSekolahAsal) && jalurPendaftaran.toLowerCase() === 'afirmasi') {
        console.log('%c[fetchSekolahTujuan] PENANGANAN KHUSUS: SD/MI + Afirmasi', 'background: #f00; color: #fff; font-size: 14px;');

        try {
          // Ambil data SMP (SMPN dan SMPS)
          const tipeSekolahTujuanSMP = ['311', '312']; // SMPN, SMPS
          let allSchools = [];

          for (const tipeId of tipeSekolahTujuanSMP) {
            console.log("line 1300 sekolah/type:", selectedTipeSekolah);
            const response = await axios.get(`${import.meta.env.VITE_API_URL}/sekolah/tipe/${tipeId}`);
            if (response.data && response.data.length > 0) {
              const schoolsWithDistance = response.data.map(school => {
                const schoolLat = parseFloat(school.latitude) || 0;
                const schoolLng = parseFloat(school.longitude) || 0;
                const userLat = coordinates?.lat || formData.latitude || 0;
                const userLng = coordinates?.lng || formData.longitude || 0;
                const distance = calculateDistance(userLat, userLng, schoolLat, schoolLng);

                setFormData(prev => ({
                  ...prev,
                  jarak_sekolah_tujuan_1: school.id_sekolah == formData.id_sekolah_tujuan_1 ? distance : 0,
                  jarak_sekolah_tujuan_2: school.id_sekolah == formData.id_sekolah_tujuan_2 ? distance : 0,
                  jarak_sekolah_tujuan_3: school.id_sekolah == formData.id_sekolah_tujuan_3 ? distance : 0,
                }));

                return {
                  id: parseInt(school.id_sekolah),
                  name: school.nama,
                  distance: distance
                };
              });
              allSchools = [...allSchools, ...schoolsWithDistance];
            }
          }

          if (allSchools.length > 0) {
            allSchools.sort((a, b) => a.distance - b.distance);
            setNearbySchools(allSchools.slice(0, 10));
            console.log('%c[fetchSekolahTujuan] Berhasil menampilkan SMP untuk SD/MI + Afirmasi', 'background: #f00; color: #fff; font-size: 12px;');
            console.log('Sekolah yang ditampilkan:', allSchools.slice(0, 10));
          } else {
            toast.warning('Tidak ada SMP yang ditemukan di sekitar lokasi Anda');
          }
        } catch (error) {
          console.error('Error fetching SMP schools:', error);
          toast.error('Terjadi kesalahan saat mengambil data sekolah');
        }
        return;
      }

      // Untuk jalur domisili dengan tipe sekolah tertentu, gunakan updateSekolahTujuan
      if (((['112', '122'].includes(tipeSekolahAsal)) ||
        (['211', '212', '221', '222'].includes(tipeSekolahAsal)) ||
        (['311', '312', '321', '322'].includes(tipeSekolahAsal))) &&
        jalurPendaftaran.toLowerCase() === 'domisili') {
        // Jalur domisili dengan tipe sekolah khusus sudah ditangani di updateSekolahTujuan
        // Panggil updateSekolahTujuan untuk menangani kasus ini
        updateSekolahTujuan(tipeSekolahAsal, jalurPendaftaran);
        return;
      }

      // Untuk jalur lain atau tipe sekolah lain, ambil semua sekolah
      console.log('%c[fetchSekolahTujuan] Mengambil semua sekolah untuk jalur non-domisili', 'background: #222; color: #bada55; font-size: 12px;');

      // Buat array untuk menampung sekolah yang sudah dipilih
      const selectedSchoolIds = [
        pilihanSekolah.pilihan1,
        pilihanSekolah.pilihan2,
        pilihanSekolah.pilihan3
      ].filter(id => id !== null && id !== undefined);

      console.log('Selected school IDs:', selectedSchoolIds);

      // Ambil data sekolah dari API berdasarkan tipe (SMP/MTs)
      const tipeSekolahTujuan = ['311', '312', '321', '322']; // ID untuk SMP dan MTs (negeri dan swasta)
      console.log('Fetching sekolah tujuan...');
      console.log('Current coordinates:', coordinates);
      console.log('Current pilihan sekolah:', pilihanSekolah);

      // Jika pengguna memilih Pra Sekolah dan jalur reguler, tampilkan TK dan RA terdekat
      if (isPraSekolah && isRegularPath) {
        console.log('Pra Sekolah dan jalur reguler dipilih, menampilkan TK dan RA terdekat');

        // Pastikan koordinat tersedia
        if (!coordinates || !coordinates.lat || !coordinates.lng) {
          console.log('Koordinat tidak tersedia, tidak bisa mengambil data sekolah');
          setNearbySchools([]);
          return;
        }

        // Tentukan tipe sekolah tujuan (TK dan RA)
        const tipeSekolahTujuan = ['112', '122']; // ID untuk TK dan RA

        // Buat array untuk menyimpan semua sekolah
        let allSchools = [];

        // Ambil data untuk setiap tipe sekolah
        for (const tipeId of tipeSekolahTujuan) {
          try {
            console.log("line 1383 sekolah/type:", tipeId);
            const response = await axios.get(`${import.meta.env.VITE_API_URL}/sekolah/tipe/${tipeId}`);

            if (response.data && response.data.length > 0) {
              // Konversi data sekolah dengan jarak
              const schoolsWithDistance = response.data.map(school => {
                // Pastikan latitude dan longitude valid
                const schoolLat = parseFloat(school.latitude) || 0;
                const schoolLng = parseFloat(school.longitude) || 0;
                const userLat = coordinates?.lat || formData.latitude || 0;
                const userLng = coordinates?.lng || formData.longitude || 0;

                // Hitung jarak menggunakan fungsi calculateDistance
                const distance = calculateDistance(
                  userLat,
                  userLng,
                  schoolLat,
                  schoolLng
                );

                setFormData(prev => ({
                  ...prev,
                  jarak_sekolah_tujuan_1: school.id_sekolah == formData.id_sekolah_tujuan_1 ? distance : 0,
                  jarak_sekolah_tujuan_2: school.id_sekolah == formData.id_sekolah_tujuan_2 ? distance : 0,
                  jarak_sekolah_tujuan_3: school.id_sekolah == formData.id_sekolah_tujuan_3 ? distance : 0,
                }));

                return {
                  id: parseInt(school.id_sekolah),
                  name: school.nama,
                  distance: distance
                };
              });

              // Tambahkan ke array sekolah
              allSchools = [...allSchools, ...schoolsWithDistance];
            }
          } catch (error) {
            console.error(`Error fetching schools for tipe ${tipeId}:`, error);
          }
        }

        // Jika berhasil mendapatkan data sekolah
        if (allSchools.length > 0) {
          // Urutkan berdasarkan jarak
          allSchools.sort((a, b) => a.distance - b.distance);

          // Ambil sekolah terdekat (maksimal 10)
          const nearestSchools = allSchools.slice(0, 10);

          console.log('Nearest TK/RA schools:', nearestSchools);

          // Set data sekolah
          setNearbySchools(nearestSchools);

          // Buat options untuk dropdown (jika masih diperlukan)
          const options = allSchools.map(school => ({
            value: school.id,
            label: `${school.name} (${school.tipe})`
          }));
          setSekolahTujuanOptions(options);
        } else {
          console.log('Tidak ada TK/RA yang ditemukan');
          setNearbySchools([]);
          setSekolahTujuanOptions([]);

          // Tampilkan pesan ke pengguna
          if (hasError) {
            toast.error('Terjadi kesalahan saat mengambil data TK/RA. Silakan coba lagi nanti.');
          } else {
            toast.info('Tidak ada data TK/RA terdekat yang ditemukan. Silakan pastikan lokasi Anda sudah benar.');
          }
        }
      } else {
        // Untuk kasus lainnya (bukan Pra Sekolah dan jalur reguler)

        // Buat array untuk menampung sekolah yang sudah dipilih
        const selectedSchoolIds = [
          pilihanSekolah.pilihan1,
          pilihanSekolah.pilihan2,
          pilihanSekolah.pilihan3
        ].filter(id => id !== null && id !== undefined);

        console.log('Selected school IDs:', selectedSchoolIds);
        console.log("sekolah asals", pendaftaranData.id_tipe_sekolah_asal);

        // Ambil data sekolah dari API berdasarkan tipe (SMP/MTs)
        const tipeSekolahTujuan = ['311', '312', '321', '322']; // ID untuk SMP dan MTs (negeri dan swasta)

        // Buat array untuk menyimpan semua sekolah
        let allSchools = [];

        // Ambil data untuk setiap tipe sekolah
        for (const tipeId of tipeSekolahTujuan) {
          try {
            console.log("line 1470 sekolah/type:", tipeId);
            const response = await axios.get(`${import.meta.env.VITE_API_URL}/sekolah/tipe/${tipeId}`);

            if (response.data && response.data.length > 0) {
              // Konversi data sekolah dengan jarak
              const schoolsWithDistance = response.data.map(school => {
                // Pastikan latitude dan longitude valid
                const schoolLat = parseFloat(school.latitude) || 0;
                const schoolLng = parseFloat(school.longitude) || 0;
                const userLat = coordinates?.lat || formData.latitude || 0;
                const userLng = coordinates?.lng || formData.longitude || 0;

                // Hitung jarak menggunakan fungsi calculateDistance
                const distance = calculateDistance(
                  userLat,
                  userLng,
                  schoolLat,
                  schoolLng
                );

                setFormData(prev => ({
                  ...prev,
                  jarak_sekolah_tujuan_1: school.id_sekolah == formData.id_sekolah_tujuan_1 ? distance : 0,
                  jarak_sekolah_tujuan_2: school.id_sekolah == formData.id_sekolah_tujuan_2 ? distance : 0,
                  jarak_sekolah_tujuan_3: school.id_sekolah == formData.id_sekolah_tujuan_3 ? distance : 0,
                }));

                return {
                  id: parseInt(school.id_sekolah),
                  name: school.nama,
                  distance: distance
                };
              });

              // Tambahkan ke array sekolah
              allSchools = [...allSchools, ...schoolsWithDistance];
            }
          } catch (error) {
            console.error(`Error fetching schools for tipe ${tipeId}:`, error);
          }
        }

        // Jika berhasil mendapatkan data sekolah
        if (allSchools.length > 0) {
          // Ambil sekolah yang sudah dipilih
          const selectedSchools = allSchools.filter(school =>
            selectedSchoolIds.includes(school.id)
          );

          // Ambil sekolah lainnya
          const otherSchools = allSchools.filter(school =>
            !selectedSchoolIds.includes(school.id)
          );

          // Urutkan berdasarkan jarak
          otherSchools.sort((a, b) => a.distance - b.distance);

          // Ambil sekolah terdekat (maksimal 10 - jumlah sekolah yang dipilih)
          const nearestSchools = otherSchools.slice(0, 10 - selectedSchools.length);

          // Gabungkan sekolah yang dipilih dengan sekolah terdekat
          let finalSchools = [...selectedSchools, ...nearestSchools];

          // Urutkan semua sekolah (termasuk yang dipilih) berdasarkan jarak
          finalSchools.sort((a, b) => a.distance - b.distance);

          console.log('Selected schools:', selectedSchools);
          console.log('Final schools list (sorted by distance):', finalSchools);

          // Set data sekolah
          setNearbySchools(finalSchools);

          // Buat options untuk dropdown (jika masih diperlukan)
          const options = allSchools.map(school => ({
            value: school.id,
            label: school.name
          }));
          setSekolahTujuanOptions(options);
        } else {
          console.error('No schools found from API');
          setNearbySchools([]);
        }
      }
    } catch (error) {
      console.error('Error in fetchSekolahTujuan:', error);
      setNearbySchools([]);
    }
  };

  // Efek untuk mengambil data sekolah tujuan saat komponen dimuat
  useEffect(() => {
    fetchSekolahTujuan();
  }, []);

  // Efek untuk memastikan pilihan sekolah diperbarui saat nearbySchools berubah
  useEffect(() => {
    if (nearbySchools.length > 0) {
      console.log('nearbySchools updated, current pilihanSekolah:', pilihanSekolah);
    }
  }, [nearbySchools]);

  // Efek untuk update koordinat dan fetch sekolah tujuan
  useEffect(() => {
    if (formData.latitude && formData.longitude) {
      // Update koordinat dari formData
      setCoordinates({
        lat: parseFloat(formData.latitude),
        lng: parseFloat(formData.longitude)
      });

      // Jika koordinat valid, ambil data sekolah tujuan
      if (parseFloat(formData.latitude) !== 0 && parseFloat(formData.longitude) !== 0) {
        fetchSekolahTujuan();
      }
    }
  }, [formData.latitude, formData.longitude]);

  // Efek untuk update sekolah tujuan saat koordinat berubah
  useEffect(() => {
    if (coordinates && coordinates.lat && coordinates.lng) {
      // Jika koordinat valid, ambil data sekolah tujuan
      fetchSekolahTujuan();
    }
  }, [coordinates]);

  // Efek untuk memperbarui data sekolah tujuan saat tipe sekolah atau jalur pendaftaran berubah
  useEffect(() => {
    if (formData.jalur_pendaftaran) {
      // Jika pengguna memilih Pra Sekolah dan jalur reguler, fetch data TK dan RA
      if (isPraSekolah && isRegularPath) {
        console.log('Pra Sekolah dan jalur reguler dipilih, mengambil data TK dan RA');
        // Pastikan koordinat tersedia sebelum fetch data
        if (coordinates && coordinates.lat && coordinates.lng) {
          fetchTKdanRA();
        } else {
          console.log('Koordinat tidak tersedia, tidak bisa mengambil data TK dan RA');
          toast.warning('Koordinat lokasi tidak tersedia. Silakan atur lokasi Anda terlebih dahulu.');
        }
      } else if (!isPraSekolah) {
        // Hanya fetch sekolah tujuan jika bukan Pra Sekolah
        fetchSekolahTujuan();
      }
    }
  }, [formData.jalur_pendaftaran, isPraSekolah, isRegularPath, coordinates]);

  // Efek khusus untuk menangani kasus TK/RA + Mutasi
  useEffect(() => {
    // Cek apakah ini kasus TK/RA + Mutasi
    const isTKRA = ['112', '122'].includes(String(formData.id_tipe_sekolah_asal));
    const isMutasi = formData.jalur_pendaftaran?.toLowerCase() === 'mutasi';

    console.log('%c[useEffect TK/RA + Mutasi] Cek kondisi:', 'background: #f00; color: #fff; font-size: 12px;');
    console.log('formData.id_tipe_sekolah_asal:', formData.id_tipe_sekolah_asal);
    console.log('formData.jalur_pendaftaran:', formData.jalur_pendaftaran);
    console.log('isTKRA:', isTKRA);
    console.log('isMutasi:', isMutasi);

    if (isTKRA && isMutasi && coordinates) {
      console.log('%c[useEffect TK/RA + Mutasi] MATCH: Memanggil handleTKMutasi', 'background: #f00; color: #fff; font-size: 12px;');
      // Panggil fungsi khusus untuk TK/RA + Mutasi
      handleTKMutasi();
    }
  }, [formData.id_tipe_sekolah_asal, formData.jalur_pendaftaran, coordinates]);

  // Handler untuk map click
  const handleMapCoordinateChange = useCallback((e) => {
    const newCoords = {
      lat: e.latLng.lat(),
      lng: e.latLng.lng()
    };

    // Update coordinates untuk marker
    setCoordinates(newCoords);
    setCenter(newCoords);

    // Update formData
    setFormData(prev => ({
      ...prev,
      latitude: newCoords.lat.toString(),
      longitude: newCoords.lng.toString()
    }));

    // Reverse geocoding untuk mendapatkan alamat
    if (window.google && window.google.maps) {
      const geocoder = new window.google.maps.Geocoder();
      geocoder.geocode({ location: { lat: newCoords.lat, lng: newCoords.lng } }, (results, status) => {
        if (status === 'OK' && results[0]) {
          const newAddress = results[0].formatted_address;
          setAddress(newAddress);
          setFormData(prev => ({
            ...prev,
            alamat: newAddress
          }));

          // Ambil data sekolah tujuan dengan koordinat baru
          fetchSekolahTujuan();
        }
      });
    }
  }, [fetchSekolahTujuan]);

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      setIsLocating(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newCoords = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setCoordinates(newCoords);
          setCenter(newCoords);
          setIsLocating(false);
        },
        (error) => {
          console.error("Error getting location:", error);
          toast.error("Tidak dapat mengakses lokasi Anda. Pastikan GPS aktif dan izin lokasi diberikan.");
          setIsLocating(false);
        },
        {
          enableHighAccuracy: true,
          timeout: 5000,
          maximumAge: 0
        }
      );
    } else {
      toast.error("Browser Anda tidak mendukung geolokasi.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);

      const userDataString = localStorage.getItem('userData');
      if (!userDataString) {
        toast.error('Silakan login terlebih dahulu');
        navigate('/login');
        return;
      }

      const userData = JSON.parse(userDataString);

      // Update password if provided
      if (formData.password) {
        try {
          const userResponse = await axios.put(`${import.meta.env.VITE_API_URL}/user/${userData.id_user}`, {
            password: formData.password
          });
          if (userResponse.data.success) {
            toast.success('Password berhasil diperbarui');
          }
        } catch (error) {
          console.error('Error updating password:', error);
          toast.error('Gagal memperbarui password');
          return;
        }
      }
      // Update pendaftaran data
      const pendaftaranData = {
        nisn: formData.nisn,
        nomor_telepon: formData.nomor_telepon,
        provinsi: formData.provinsi,
        kabupaten: formData.kabupaten,
        kecamatan: formData.kecamatan,
        kelurahan: formData.kelurahan,
        latitude: formData.latitude,
        longitude: formData.longitude,
        sekolah_asal: formData.sekolah_asal,
        tahun_lulus: formData.tahun_lulus,
        id_sekolah_tujuan_1: formData.id_sekolah_tujuan_1,
        id_sekolah_tujuan_2: formData.id_sekolah_tujuan_2,
        id_sekolah_tujuan_3: formData.id_sekolah_tujuan_3,
        arak_sekolah_tujuan_1: nearbySchools.find(s => s.id === formData.id_sekolah_tujuan_1)?.distance || 0,
        jarak_sekolah_tujuan_2: nearbySchools.find(s => s.id === formData.id_sekolah_tujuan_2)?.distance || 0,
        jarak_sekolah_tujuan_3: nearbySchools.find(s => s.id === formData.id_sekolah_tujuan_3)?.distance || 0,
        id_jalur_pendaftaran: formData.id_jalur_pendaftaran,
        id_tipe_sekolah_asal: formData.id_tipe_sekolah_asal,
        id_sekolah_asal: formData.id_sekolah_asal,

      };

      console.log('Mengirim data pendaftaran:', pendaftaranData);
      const response = await axios.put(`${import.meta.env.VITE_API_URL}/pendaftaran/user/${userData.id_user}`, pendaftaranData);

      if (response.data.success) {
        // Also update user data with the new phone number and name
        try {
          await axios.put(`${import.meta.env.VITE_API_URL}/user/${userData.id_user}`, {
            phone: formData.nomor_telepon,
            fullname: formData.nama
          });

          // Update localStorage with new user data
          const updatedUserData = {
            ...userData,
            phone: formData.nomor_telepon,
            fullname: formData.nama
          };
          localStorage.setItem('userData', JSON.stringify(updatedUserData));
        } catch (error) {
          console.error('Error updating user data:', error);
          toast.error('Gagal memperbarui data user');
        }

        toast.success('Data berhasil diperbarui');
        // Update form data with response
        const updatedData = response.data.data;
        setFormData(prevData => ({
          ...prevData,
          nisn: updatedData.nisn || '',
          nomor_telepon: updatedData.nomor_telepon || '',
          provinsi: updatedData.provinsi?.nama_provinsi || '',
          kabupaten: updatedData.kabupaten_kota?.nama_kabupaten_kota || '',
          kecamatan: updatedData.kecamatan?.nama_kecamatan || '',
          kelurahan: updatedData.kelurahan?.nama_kelurahan || '',
          latitude: updatedData.latitude || '',
          longitude: updatedData.longitude || '',
          sekolah_asal: updatedData.sekolah_asal || '',
          id_sekolah_asal: updatedData.id_sekolah_asal || '',
          tahun_lulus: updatedData.tahun_lulus || '',
          id_sekolah_tujuan_1: updatedData.id_sekolah_tujuan_1 || '',
          id_sekolah_tujuan_2: updatedData.id_sekolah_tujuan_2 || '',
          id_sekolah_tujuan_3: updatedData.id_sekolah_tujuan_3 || '',
          jarak_sekolah_tujuan_1: updatedData.jarak_sekolah_tujuan_1 || '',
          jarak_sekolah_tujuan_2: updatedData.jarak_sekolah_tujuan_2 || '',
          jarak_sekolah_tujuan_3: updatedData.jarak_sekolah_tujuan_3 || '',
          password: '' // Clear password field after successful update
        }));
      } else {
        toast.error(response.data.message || 'Gagal memperbarui data');
      }
    } catch (error) {
      console.error('Error updating data:', error);
      const errorMessage = error.response?.data?.message || 'Gagal memperbarui data';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const formatDateDisplay = (dateString) => {
    if (!dateString) return '';
    const [year, month, day] = dateString.split('-');
    const months = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    return `${parseInt(day)} ${months[parseInt(month) - 1]} ${year}`;
  };

  const containerStyle = {
    width: '100%',
    height: '100%'
  };

  const areaOptions = {
    strokeColor: '#FF0000',
    strokeOpacity: 0.8,
    strokeWeight: 2,
    fillColor: '#FF0000',
    fillOpacity: 0.1,
    clickable: false,
    draggable: false,
    editable: false,
    visible: true,
    radius: 1000,
    zIndex: 1
  };

  const handleSekolahTujuanChange = (e, pilihanKe) => {
    const selectedValue = parseInt(e.target.value);

    // Update state pilihan sekolah
    setPilihanSekolah(prev => {
      const newPilihan = { ...prev };

      // Jika pilihan ini sudah dipilih di posisi lain, reset posisi tersebut
      if (selectedValue) {
        if (prev.pilihan1 === selectedValue && pilihanKe !== 1) newPilihan.pilihan1 = null;
        if (prev.pilihan2 === selectedValue && pilihanKe !== 2) newPilihan.pilihan2 = null;
        if (prev.pilihan3 === selectedValue && pilihanKe !== 3) newPilihan.pilihan3 = null;
      }

      // Set pilihan baru
      switch (pilihanKe) {
        case 1:
          newPilihan.pilihan1 = selectedValue || null;
          break;
        case 2:
          newPilihan.pilihan2 = selectedValue || null;
          break;
        case 3:
          newPilihan.pilihan3 = selectedValue || null;
          break;
        default:
          break;
      }

      return newPilihan;
    });

    // Update form data
    setFormData(prev => ({
      ...prev,
      [`id_sekolah_tujuan_${pilihanKe}`]: selectedValue || null
    }));
  };

  const handleHapusPilihanSekolah = (pilihanKe) => {
    setPilihanSekolah(prev => {
      const newPilihan = { ...prev };
      switch (pilihanKe) {
        case 1:
          newPilihan.pilihan1 = null;
          break;
        case 2:
          newPilihan.pilihan2 = null;
          break;
        case 3:
          newPilihan.pilihan3 = null;
          break;
        default:
          break;
      }
      return newPilihan;
    });

    // Update form data
    setFormData(prev => ({
      ...prev,
      [`id_sekolah_tujuan_${pilihanKe}`]: null
    }));
  };

  const handleSekolahChange = (schoolId) => {
    // Konversi schoolId ke integer
    const id = parseInt(schoolId);

    setPilihanSekolah(prev => {
      const newPilihan = { ...prev };

      // Jika sekolah sudah dipilih di pilihan1
      if (newPilihan.pilihan1 === id) {
        newPilihan.pilihan1 = null;
      }
      // Jika sekolah sudah dipilih di pilihan2
      else if (newPilihan.pilihan2 === id) {
        newPilihan.pilihan2 = null;
      }
      // Jika sekolah sudah dipilih di pilihan3
      else if (newPilihan.pilihan3 === id) {
        newPilihan.pilihan3 = null;
      }
      // Jika sekolah belum dipilih, tambahkan ke pilihan yang kosong
      else {
        if (newPilihan.pilihan1 === null) {
          newPilihan.pilihan1 = id;
        } else if (newPilihan.pilihan2 === null) {
          newPilihan.pilihan2 = id;
        } else if (newPilihan.pilihan3 === null) {
          newPilihan.pilihan3 = id;
        }
      }

      // Update form data
      setFormData(prevForm => ({
        ...prevForm,
        id_sekolah_tujuan_1: newPilihan.pilihan1,
        id_sekolah_tujuan_2: newPilihan.pilihan2,
        id_sekolah_tujuan_3: newPilihan.pilihan3
      }));

      return newPilihan;
    });
  };

  const isSchoolSelected = (schoolId) => {
    console.log('Checking if school', schoolId, 'is selected');
    console.log('Current pilihanSekolah:', pilihanSekolah);

    // Pastikan schoolId adalah integer
    const id = parseInt(schoolId);

    // Periksa apakah sekolah ada di salah satu pilihan
    const result =
      pilihanSekolah.pilihan1 === id ||
      pilihanSekolah.pilihan2 === id ||
      pilihanSekolah.pilihan3 === id;

    console.log('Result for school', id, ':', result);
    return result;
  };

  const getSelectedCount = () => {
    let count = 0;
    if (pilihanSekolah.pilihan1) count++;
    if (pilihanSekolah.pilihan2) count++;
    if (pilihanSekolah.pilihan3) count++;
    return count;
  };

  // Handler untuk input manual sekolah tujuan
  const handleManualSekolahTujuanChange = (e) => {
    const { value } = e.target;
    setManualSekolahTujuan(value);

    // Update form data dengan nilai manual
    setFormData(prev => ({
      ...prev,
      sekolah_tujuan_manual: value
    }));
  };

  // Load user data from localStorage and pendaftaran
  useEffect(() => {
    // Ambil data user dari localStorage
    const userDataString = localStorage.getItem('userData');
    if (!userDataString) {
      toast.error('Sesi Anda telah berakhir. Silakan login kembali.');
      // Simpan halaman saat ini untuk redirect setelah login
      sessionStorage.setItem('redirectAfterLogin', '/user/data-pendaftar');
      navigate('/login');
      return;
    }

    try {
      const userData = JSON.parse(userDataString);

      const fetchPendaftaranData = async () => {
        try {
          // Ambil token dari userData, bukan langsung dari localStorage
          const token = userData.token;
          if (!token) {
            toast.error('Sesi Anda telah berakhir. Silakan login kembali.');
            // Simpan halaman saat ini untuk redirect setelah login
            sessionStorage.setItem('redirectAfterLogin', '/user/data-pendaftar');
            navigate('/login');
            return;
          }

          // Gunakan endpoint yang benar: /pendaftaran/user/{id_user}
          const response = await axios.get(`${import.meta.env.VITE_API_URL}/pendaftaran/user/${userData.id_user}`, {
            headers: {
              Authorization: `Bearer ${token}`
            }
          });

          if (response.data.success) {
            const pendaftaranData = response.data.data;
            console.log('Pendaftaran data:', pendaftaranData);

            let jalurPendaftaran = '';
            let idJalurPendaftaran = 0;

            if (pendaftaranData.jalur_pendaftaran) {
              // Konversi jalur pendaftaran dari objek ke string
              jalurPendaftaran = pendaftaranData.jalur_pendaftaran.nama?.toLowerCase() || '';
              console.log('Converted jalur pendaftaran:', jalurPendaftaran);

              // Normalisasi nilai jalur pendaftaran untuk memastikan konsistensi
              if (jalurPendaftaran.includes('zonasi') || jalurPendaftaran.includes('domisili')) {
                jalurPendaftaran = 'domisili';
                idJalurPendaftaran = 1;
              } else if (jalurPendaftaran.includes('prestasi')) {
                jalurPendaftaran = 'prestasi';
                idJalurPendaftaran = 2;
              } else if (jalurPendaftaran.includes('mutasi') || jalurPendaftaran.includes('pindahan')) {
                jalurPendaftaran = 'mutasi';
                idJalurPendaftaran = 3;
              } else if (jalurPendaftaran.includes('afirmasi')) {
                jalurPendaftaran = 'afirmasi';
                idJalurPendaftaran = 4;
              } else if (jalurPendaftaran.includes('reguler') || jalurPendaftaran.includes('mandiri')) {
                jalurPendaftaran = 'reguler';
                idJalurPendaftaran = 5;
              }

              console.log('Normalized jalur pendaftaran:', jalurPendaftaran);

              // Ambil data pilihan sekolah dari model pendaftaran
              const pilihan1 = pendaftaranData.id_sekolah_tujuan_1 ? parseInt(pendaftaranData.id_sekolah_tujuan_1) : null;
              const pilihan2 = pendaftaranData.id_sekolah_tujuan_2 ? parseInt(pendaftaranData.id_sekolah_tujuan_2) : null;
              const pilihan3 = pendaftaranData.id_sekolah_tujuan_3 ? parseInt(pendaftaranData.id_sekolah_tujuan_3) : null;

              // Update state pilihan sekolah
              setPilihanSekolah({
                pilihan1,
                pilihan2,
                pilihan3
              });

              // Log data pilihan sekolah untuk debugging
              console.log('Pilihan sekolah dari database:', {
                pilihan1,
                pilihan2,
                pilihan3
              });
              console.log('ID Sekolah Tujuan 1:', pendaftaranData.id_sekolah_tujuan_1);
              console.log('ID Sekolah Tujuan 2:', pendaftaranData.id_sekolah_tujuan_2);
              console.log('ID Sekolah Tujuan 3:', pendaftaranData.id_sekolah_tujuan_3);

              // Jika ada data sekolah tujuan dari API, gunakan untuk mengisi nearbySchools
              const selectedSchools = [];

              // Cek apakah ada data sekolah tujuan 1
              if (pendaftaranData.sekolah_tujuan_1_data && pilihan1) {
                selectedSchools.push({
                  id: pilihan1,
                  name: pendaftaranData.sekolah_tujuan_1_data.nama,
                  distance: 0
                });
                console.log('Added sekolah tujuan 1:', pendaftaranData.sekolah_tujuan_1_data.nama);
              }

              // Cek apakah ada data sekolah tujuan 2
              if (pendaftaranData.sekolah_tujuan_2_data && pilihan2) {
                selectedSchools.push({
                  id: pilihan2,
                  name: pendaftaranData.sekolah_tujuan_2_data.nama,
                  distance: 0
                });
                console.log('Added sekolah tujuan 2:', pendaftaranData.sekolah_tujuan_2_data.nama);
              }

              // Cek apakah ada data sekolah tujuan 3
              if (pendaftaranData.sekolah_tujuan_3_data && pilihan3) {
                selectedSchools.push({
                  id: pilihan3,
                  name: pendaftaranData.sekolah_tujuan_3_data.nama,
                  distance: 0
                });
                console.log('Added sekolah tujuan 3:', pendaftaranData.sekolah_tujuan_3_data.nama);
              }

              // Jika ada sekolah yang dipilih dari API, tambahkan ke nearbySchools
              if (selectedSchools.length > 0) {
                console.log('Setting selected schools from API:', selectedSchools);
                setNearbySchools(selectedSchools);
              }

              // Ambil data sekolah tujuan
              fetchSekolahTujuan();

              // Update formData dengan data dari pendaftaran
              setFormData(prevData => {
                return {
                  ...prevData,
                  nik: pendaftaranData.nik || '',
                  nama: pendaftaranData.nama_siswa || '', // Use nama_siswa from pendaftaran
                  nisn: pendaftaranData.nisn || '',
                  tempat_lahir: pendaftaranData.tempat_lahir || '',
                  tanggal_lahir: pendaftaranData.tanggal_lahir ? pendaftaranData.tanggal_lahir.split('T')[0] : '',
                  jenis_kelamin: pendaftaranData.jenis_kelamin?.nama || '',
                  nomor_telepon: pendaftaranData.nomor_telepon || '',
                  nama_ayah: pendaftaranData.nama_ayah || '',
                  nama_ibu: pendaftaranData.nama_ibu || '',
                  alamat: pendaftaranData.alamat || '',
                  provinsi: pendaftaranData.id_provinsi || '',
                  kabupaten: pendaftaranData.kabupaten_kota?.nama_kabupaten_kota || '',
                  kecamatan: pendaftaranData.kecamatan?.nama_kecamatan || '',
                  kelurahan: pendaftaranData.kelurahan?.nama_kelurahan || '',
                  latitude: pendaftaranData.latitude || '',
                  longitude: pendaftaranData.longitude || '',
                  sekolah_asal: pendaftaranData.sekolah_asal || '',
                  id_sekolah_asal: pendaftaranData.id_sekolah_asal || '',
                  tahun_lulus: pendaftaranData.tahun_lulus || '',
                  id_sekolah_tujuan_1: pilihan1,
                  id_sekolah_tujuan_2: pilihan2,
                  id_sekolah_tujuan_3: pilihan3,
                  id_tipe_sekolah_asal: pendaftaranData.id_tipe_sekolah_asal || pendaftaranData.sekolah_asal_data?.id_tipe_sekolah || '',
                  jalur_pendaftaran: jalurPendaftaran,
                  is_diterima: pendaftaranData.is_diterima,
                  id_jalur_pendaftaran: idJalurPendaftaran
                };
              });
            }

            // Log data sekolah asal untuk debugging
            console.log('Sekolah Asal Data:', pendaftaranData.sekolah_asal_data);
            console.log('ID Sekolah Asal:', pendaftaranData.id_sekolah_asal);
            console.log('ID Tipe Sekolah Asal:', pendaftaranData.id_tipe_sekolah_asal);
            console.log('ID Jalur Pendaftaran:', pendaftaranData.id_jalur_pendaftaran);
            console.log('Jalur Pendaftaran Nama:', pendaftaranData.jalur_pendaftaran?.nama);

            // Set isPraSekolah jika tipe sekolah asal adalah Pra Sekolah (ID 111)
            if (pendaftaranData.id_tipe_sekolah_asal === "111" || pendaftaranData.id_tipe_sekolah_asal === 111) {
              console.log('Setting isPraSekolah to true karena id_tipe_sekolah_asal adalah 111');
              setIsPraSekolah(true);
              setSelectedTipeSekolah("111");

              // Pastikan nilai sekolah_asal tersedia untuk input manual
              if (pendaftaranData.sekolah_asal) {
                console.log('Setting sekolah_asal untuk Pra Sekolah:', pendaftaranData.sekolah_asal);
                setFormData(prev => ({
                  ...prev,
                  sekolah_asal: pendaftaranData.sekolah_asal
                }));
              }
            } else {
              setIsPraSekolah(false);
            }

            // Set isRegularPath jika jalur pendaftaran adalah reguler
            if (pendaftaranData.jalur_pendaftaran?.nama?.toLowerCase() === 'reguler' || jalurPendaftaran === 'reguler') {
              console.log('Setting isRegularPath to true karena jalur pendaftaran adalah reguler');
              setIsRegularPath(true);
            } else {
              setIsRegularPath(false);
            }

            // Set alamat if available
            if (pendaftaranData.alamat) {
              setAddress(pendaftaranData.alamat);
            }

            // Set coordinates if available
            if (pendaftaranData.latitude && pendaftaranData.longitude) {
              const coords = {
                lat: parseFloat(pendaftaranData.latitude),
                lng: parseFloat(pendaftaranData.longitude)
              };
              setCoordinates(coords);
              setCenter(coords);

              // Setelah koordinat diset, ambil data sekolah tujuan
              fetchSekolahTujuan();
            }
          }
        } catch (error) {
          console.error('Error fetching pendaftaran data:', error);
          toast.error('Gagal mengambil data pendaftaran');
        }
      };

      fetchPendaftaranData();
    } catch (error) {
      toast.error('Terjadi kesalahan saat memuat data. Silakan login kembali.');
      navigate('/login');
    }
  }, [navigate]);

  // Efek untuk memperbarui checkbox berdasarkan data sekolah
  useEffect(() => {
    // Jika sekolah_asal ada tapi id_tipe_sekolah_asal tidak ada, berarti sekolah tidak ada di daftar
    if (formData.sekolah_asal && !formData.id_tipe_sekolah_asal) {
      setIsCheckboxChecked(true);
    }
  }, [formData.sekolah_asal, formData.id_tipe_sekolah_asal]);

  // Efek untuk mengatur jalur pendaftaran
  useEffect(() => {
    if (formData.jalur_pendaftaran) {
      console.log('Setting isRegularPath based on jalur:', formData.jalur_pendaftaran);
      setIsRegularPath(formData.jalur_pendaftaran === 'reguler');
    }
  }, [formData.jalur_pendaftaran]);

  // Fungsi untuk mengambil data TK dan RA terdekat
  const fetchTKdanRA = async () => {
    try {
      console.log('Fetching TK dan RA terdekat...');

      // Pastikan koordinat tersedia
      if (!coordinates || !coordinates.lat || !coordinates.lng) {
        console.log('Koordinat tidak tersedia, tidak bisa mengambil data sekolah');
        setNearbySchools([]);
        toast.warning('Koordinat lokasi tidak tersedia. Silakan atur lokasi Anda terlebih dahulu.');
        return;
      }

      // Tentukan tipe sekolah tujuan (TK dan RA)
      const tipeSekolahTujuan = ['112', '122']; // ID untuk TK dan RA

      // Buat array untuk menyimpan semua sekolah
      let allSchools = [];

      // Ambil data untuk setiap tipe sekolah
      for (const tipeId of tipeSekolahTujuan) {
        try {
          console.log("line 2235 sekolah/type:", tipeId);
          const response = await axios.get(`${import.meta.env.VITE_API_URL}/sekolah/tipe/${tipeId}`);

          if (response.data && response.data.length > 0) {
            // Konversi data sekolah dengan jarak
            const schoolsWithDistance = response.data.map(school => {
              // Pastikan latitude dan longitude valid
              const schoolLat = parseFloat(school.latitude) || 0;
              const schoolLng = parseFloat(school.longitude) || 0;
              const userLat = coordinates?.lat || formData.latitude || 0;
              const userLng = coordinates?.lng || formData.longitude || 0;

              // Hitung jarak menggunakan fungsi calculateDistance
              const distance = calculateDistance(
                userLat,
                userLng,
                schoolLat,
                schoolLng
              );

              return {
                id: parseInt(school.id_sekolah),
                name: school.nama,
                distance: distance,
                tipe: tipeId === '112' ? 'TK' : 'RA' // Tambahkan informasi tipe sekolah
              };
            });

            // Tambahkan ke array sekolah
            allSchools = [...allSchools, ...schoolsWithDistance];
          }
        } catch (error) {
          console.error(`Error fetching schools for tipe ${tipeId}:`, error);
        }
      }

      // Jika berhasil mendapatkan data sekolah
      if (allSchools.length > 0) {
        // Urutkan berdasarkan jarak
        allSchools.sort((a, b) => a.distance - b.distance);

        // Ambil sekolah terdekat (maksimal 10)
        const nearestSchools = allSchools.slice(0, 10);

        console.log('Nearest TK/RA schools:', nearestSchools);

        // Set data sekolah
        setNearbySchools(nearestSchools);

        // Buat options untuk dropdown (jika masih diperlukan)
        const options = allSchools.map(school => ({
          value: school.id,
          label: `${school.name} (${school.tipe})`
        }));
        setSekolahTujuanOptions(options);
      } else {
        console.log('Tidak ada TK/RA yang ditemukan');
        setNearbySchools([]);
        setSekolahTujuanOptions([]);

        // Tampilkan pesan ke pengguna
        if (hasError) {
          toast.error('Terjadi kesalahan saat mengambil data TK/RA. Silakan coba lagi nanti.');
        } else {
          toast.info('Tidak ada data TK/RA terdekat yang ditemukan. Silakan pastikan lokasi Anda sudah benar.');
        }
      }
    } catch (error) {
      console.error('Error in fetchTKdanRA:', error);
      setNearbySchools([]);
      setSekolahTujuanOptions([]);
      // Tampilkan pesan error ke pengguna
      toast.error('Terjadi kesalahan saat mengambil data TK/RA. Silakan coba lagi nanti.');
    }
  };

  return (
    <UserGuard>
      <div className="min-h-screen flex flex-col bg-[#EBEBEB]">
        <div className="fixed top-0 w-full z-50">
          <UserHeader isOpen={isOpen} toggleSidebar={() => setIsOpen(!isOpen)} />
        </div>

        <div className="flex flex-1 pt-[60px]">
          <div className="fixed left-0 h-[calc(100vh-73px)] z-40">
            <UserSidebar isOpen={isOpen} toggleSidebar={() => setIsOpen(!isOpen)} isMobile={isMobile} />
          </div>

          <div className={`flex-1 ${isOpen ? 'md:ml-64' : ''}`}>
            <main className="p-2 sm:p-4 md:p-6 lg:p-8">
              <Card className="p-4 sm:p-6">
                <Typography variant="h5" color="blue-gray" className="mb-4 sm:mb-6 text-lg sm:text-xl">
                  Data Pendaftar
                </Typography>

                <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
                  <div className="grid grid-cols-1 gap-4 sm:gap-6">
                    {/* NIK */}
                    <InputField
                      label="NIK"
                      type="text"
                      name="nik"
                      value={formData.nik}
                      onChange={handleChange}
                      required
                      readOnly
                      className="w-3/4 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500 bg-gray-100"
                    />

                    {/* NISN */}
                    <InputField
                      label="NISN"
                      type="text"
                      name="nisn"
                      value={formData.nisn}
                      onChange={handleChange}
                      readOnly={formData.is_diterima}
                      className={formData.is_diterima ? "bg-gray-100" : ""}
                      required
                    />

                    {/* Nama Lengkap */}
                    <InputField
                      label="Nama Siswa"
                      type="text"
                      name="nama"
                      value={formData.nama}
                      onChange={handleChange}
                      required
                      readOnly
                      className="w-3/4 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500 bg-gray-100"
                    />

                    {/* Jenis Kelamin */}
                    <div className="w-full">
                      <Typography variant="small" className="text-gray-700 mb-2">
                        Jenis Kelamin
                      </Typography>
                      <div className="flex gap-4">
                        <Radio
                          name="jenis_kelamin"
                          label="Laki-laki"
                          value="LAKI-LAKI"
                          checked={formData.jenis_kelamin === "LAKI-LAKI"}
                          onChange={handleChange}
                          disabled
                        />
                        <Radio
                          name="jenis_kelamin"
                          label="Perempuan"
                          value="PEREMPUAN"
                          checked={formData.jenis_kelamin === "PEREMPUAN"}
                          onChange={handleChange}
                          disabled
                        />
                      </div>
                    </div>

                    {/* Tempat dan Tanggal Lahir */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                      <InputField
                        label="Tempat Lahir"
                        type="text"
                        name="tempat_lahir"
                        value={formData.tempat_lahir}
                        onChange={handleChange}
                        required
                        readOnly
                        className="w-3/4 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500 bg-gray-100"
                      />

                      <div className="w-3/4">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Tanggal Lahir
                        </label>
                        <input
                          type="text"
                          value={formData.tanggal_lahir ? formatDateDisplay(formData.tanggal_lahir) : ''}
                          readOnly
                          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500 bg-gray-100"
                        />
                        <input
                          type="date"
                          name="tanggal_lahir"
                          value={formData.tanggal_lahir}
                          onChange={handleChange}
                          className="hidden"
                        />
                      </div>
                    </div>

                    {/* Nama Ayah */}
                    <InputField
                      label="Nama Ayah"
                      type="text"
                      name="nama_ayah"
                      value={formData.nama_ayah}
                      onChange={handleChange}
                      required
                      readOnly
                      className="w-3/4 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500 bg-gray-100"
                    />

                    {/* Nama Ibu */}
                    <InputField
                      label="Nama Ibu"
                      type="text"
                      name="nama_ibu"
                      value={formData.nama_ibu}
                      onChange={handleChange}
                      required
                      readOnly
                      className="w-3/4 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500 bg-gray-100"
                    />

                    {/* No. Telepon */}
                    <InputField
                      label="Nomor Telepon"
                      type="tel"
                      name="nomor_telepon"
                      value={formData.nomor_telepon}
                      onChange={handleChange}
                      readOnly={formData.is_diterima}
                      className={formData.is_diterima ? "bg-gray-100" : ""}
                      required
                    />

                    {/* Alamat */}
                    <TextAreaField
                      label="Alamat"
                      type="text"
                      name="alamat"
                      value={formData.alamat}
                      onChange={handleChange}
                      required
                      readOnly
                      className="w-3/4 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500 bg-gray-100"
                    />

                    {/* Provinsi, Kabupaten/Kota, Kecamatan, Kelurahan/Desa */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                      <InputField
                        label="Provinsi"
                        type="text"
                        name="provinsi"
                        value={formData.provinsi === "35" ? "Jawa Timur" : formData.provinsi || "Jawa Timur"}
                        onChange={handleChange}
                        readOnly
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500 bg-gray-100"
                      />
                      <InputField
                        label="Kabupaten/Kota"
                        type="text"
                        name="kabupaten"
                        value={formData.kabupaten || "Kabupaten Blitar"}
                        onChange={handleChange}
                        readOnly
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500 bg-gray-100"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                      <InputField
                        label="Kecamatan"
                        type="text"
                        name="kecamatan"
                        value={formData.kecamatan || ""}
                        onChange={handleChange}
                        readOnly
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500 bg-gray-100"
                      />
                      <InputField
                        label="Kelurahan/Desa"
                        type="text"
                        name="kelurahan"
                        value={formData.kelurahan || ""}
                        onChange={handleChange}
                        readOnly
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500 bg-gray-100"
                      />
                    </div>

                    {/* Peta Maps */}
                    <div className="w-full space-y-2">
                      <Typography variant="small" className="text-gray-700 mb-2">
                        Lokasi Tempat Tinggal
                      </Typography>
                      <div className="mt-2">
                        <Maps
                          center={center}
                          coordinates={coordinates}
                          address={address}
                          mapType={mapType}
                          setMapType={setMapType}
                          isLocating={isLocating}
                          onMapLoad={() => setIsMapLoaded(true)}
                          handleMapClick={handleMapCoordinateChange}
                          isMapLoaded={isMapLoaded}
                          containerStyle={{ width: '100%', height: '400px' }}
                          areaOptions={{}}
                          setCoordinates={setCoordinates}
                          setAddress={setAddress}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4 mt-4">
                        <InputField
                          label="Latitude"
                          type="text"
                          value={formData.latitude}
                          readOnly
                          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500 bg-gray-100"
                        />
                        <InputField
                          label="Longitude"
                          type="text"
                          value={formData.longitude}
                          readOnly
                          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500 bg-gray-100"
                        />
                      </div>
                    </div>

                    {/* Password */}
                    <InputField
                      label="Password"
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Kosongkan jika tidak ingin mengubah password"
                      className="w-3/4 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500"
                    />

                    {/* Pendaftaran Sekolah */}
                    <div className="flex items-center gap-4 mt-20 mb-6">
                      <FaUniversity icon="fa-solid fa-user" className="h-6 w-6" />
                      <h3 className="text-xl font-bold">Pendaftaran Sekolah</h3>
                    </div>

                    {/* Form Pendaftaran Sekolah */}
                    <div className="space-y-4">
                      <div className="flex flex-col md:flex-row md:items-start gap-2 md:gap-4">
                        <label className="w-full md:w-1/4 text-sm font-medium text-gray-700">
                          Sekolah Asal
                        </label>
                        <div className='w-full md:w-3/4 flex flex-col gap-4'>
                          <div className="flex flex-col md:flex-row gap-4">
                            <select
                              id="pilih_tksd"
                              name="id_tipe_sekolah_asal"
                              value={formData.id_tipe_sekolah_asal || ''}
                              onChange={handleTipeSekolahChange}
                              className="w-full md:w-1/3 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500"
                            >
                              <option value="">Pilih Sekolah Asal</option>
                              <option value="111">Pra Sekolah</option>
                              <option value="112">TK</option>
                              <option value="122">RA</option>
                              <option value="211">SDN</option>
                              <option value="212">SDS</option>
                              <option value="221">MIN</option>
                              <option value="222">MIS</option>
                            </select>

                            {(formData.id_tipe_sekolah_asal === "111" || formData.id_tipe_sekolah_asal === 111 || isPraSekolah) ? (
                              <input
                                type="text"
                                name="sekolah_asal"
                                value={formData.sekolah_asal || ''}
                                onChange={handleInputChange}
                                placeholder='Masukkan nama sekolah asal'
                                className="w-full md:w-2/3 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500"
                              />
                            ) : !isCheckboxChecked ? (
                              <select
                                name="id_sekolah_asal"
                                value={formData.id_sekolah_asal || ''}
                                onChange={handleSekolahSelect}
                                className="w-full md:w-2/3 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500"
                              >
                                <option value="">Masukkan nama sekolah asal</option>
                                {sekolahOptions.map(option => (
                                  <option key={option.value} value={option.value}>
                                    {option.label}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <input
                                type="text"
                                name="sekolah_asal"
                                value={formData.sekolah_asal || ''}
                                onChange={handleInputChange}
                                placeholder='Masukkan nama sekolah asal'
                                className="w-full md:w-2/3 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500"
                              />
                            )}
                          </div>

                          {/* Checkbox untuk sekolah tidak terdaftar - sembunyikan jika jalur reguler */}
                          {!isRegularPath && (
                            <div className="flex items-center">
                              <input
                                type="checkbox"
                                id="sekolah_tidak_ada"
                                checked={isCheckboxChecked}
                                onChange={handleCheckboxChange}
                                className="mr-2 h-4 w-4"
                              />
                              <label htmlFor="sekolah_tidak_ada" className="text-sm text-gray-700">
                                Sekolah saya tidak ada di daftar tersebut
                              </label>
                            </div>
                          )}

                          {/* Input manual jika checkbox dicentang */}
                          {isCheckboxChecked && !isRegularPath && (
                            <div className="flex flex-col md:flex-row gap-4 mt-2">
                              <select
                                className="w-full md:w-1/3 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500"
                                value={selectedManualTipeSekolah}
                                onChange={handleManualTipeSekolahChange}
                              >
                                <option value="">Pilih Tipe Sekolah Asal</option>
                                {tipeSekolahOptions.map(option => (
                                  <option
                                    key={option.value}
                                    value={option.value}
                                  >
                                    {option.label}
                                  </option>
                                ))}
                              </select>
                              <input
                                type="text"
                                name="sekolah_asal"
                                value={formData.sekolah_asal || ''}
                                onChange={handleInputChange}
                                placeholder='Masukan nama sekolah asal'
                                className="w-full md:w-2/3 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500"
                              />
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-col md:flex-row md:items-start gap-2 md:gap-4">
                        <label className="w-full md:w-1/4 text-sm font-medium text-gray-700">
                          Jalur Pendaftaran
                        </label>
                        <div className="w-full md:w-3/4 flex flex-wrap gap-4">
                          {/* Tampilkan jalur domisili hanya jika bukan pra sekolah */}
                          {!isPraSekolah && (
                            <label className="flex items-center cursor-pointer">
                              <input
                                type="radio"
                                name="jalur_pendaftaran"
                                value="domisili"
                                checked={formData.jalur_pendaftaran === "domisili"}
                                onChange={(e) => {
                                  setFormData(prev => ({
                                    ...prev,
                                    id_jalur_pendaftaran: 1,
                                  }));
                                  // Cek apakah TK/RA
                                  const isTKRA = ['112', '122'].includes(String(formData.id_tipe_sekolah_asal)) ||
                                    ['112', '122'].includes(String(selectedTipeSekolah));

                                  // Cek apakah SD/MI
                                  const isSDMI = ['211', '212', '221', '222'].includes(String(formData.id_tipe_sekolah_asal)) ||
                                    ['211', '212', '221', '222'].includes(String(selectedTipeSekolah));

                                  // Cek status jadwal
                                  let isExpired = false;
                                  if (isTKRA) {
                                    isExpired = isDomisiliSDJadwalExpired();
                                  } else if (isSDMI) {
                                    isExpired = isDomisiliSMPJadwalExpired();
                                  }

                                  // Jika jadwal sudah berakhir, tampilkan dialog peringatan
                                  if (isExpired) {
                                    setJalurExpiredName('Domisili');
                                    setShowJalurExpiredDialog(true);
                                  } else {
                                    // Jika jadwal masih aktif, proses perubahan jalur pendaftaran seperti biasa
                                    handleJalurPendaftaranChange(e);
                                  }
                                }}
                                className="form-radio mr-2"
                              />
                              <span className="flex items-center">
                                {(() => {
                                  // Cek apakah TK/RA
                                  const isTKRA = ['112', '122'].includes(String(formData.id_tipe_sekolah_asal)) ||
                                    ['112', '122'].includes(String(selectedTipeSekolah));

                                  // Cek apakah SD/MI
                                  const isSDMI = ['211', '212', '221', '222'].includes(String(formData.id_tipe_sekolah_asal)) ||
                                    ['211', '212', '221', '222'].includes(String(selectedTipeSekolah));

                                  // Cek status jadwal
                                  if ((isTKRA && isDomisiliSDJadwalExpired()) || (isSDMI && isDomisiliSMPJadwalExpired())) {
                                    return (
                                      <>
                                        <span className="text-gray-400">Domisili</span>
                                        <span className="text-red-500 ml-1">(Tidak Aktif)</span>
                                      </>
                                    );
                                  }
                                  return <span>Domisili</span>;
                                })()
                                }
                              </span>
                            </label>
                          )}

                          {/* Tampilkan jalur prestasi hanya jika sekolah asal adalah SD/MI */}
                          {!isPraSekolah && (['211', '212', '221', '222'].includes(String(formData.id_tipe_sekolah_asal)) ||
                            ['211', '212', '221', '222'].includes(String(selectedTipeSekolah))) && (
                              <label className="flex items-center cursor-pointer">
                                <input
                                  type="radio"
                                  name="jalur_pendaftaran"
                                  value="prestasi"
                                  checked={formData.jalur_pendaftaran === "prestasi"}
                                  onChange={(e) => {
                                    setFormData(prev => ({
                                      ...prev,
                                      id_jalur_pendaftaran: 2,
                                    }));
                                    // Cek apakah SD/MI
                                    const isSDMI = ['211', '212', '221', '222'].includes(String(formData.id_tipe_sekolah_asal)) ||
                                      ['211', '212', '221', '222'].includes(String(selectedTipeSekolah));

                                    // Cek status jadwal prestasi SMP
                                    if (isSDMI && isPrestasiSMPJadwalExpired()) {
                                      // Jika jadwal sudah berakhir, tampilkan dialog peringatan dengan nama jalur yang sesuai
                                      setJalurExpiredName('Prestasi');
                                      setShowJalurExpiredDialog(true);
                                    } else {
                                      // Jika jadwal masih aktif, proses perubahan jalur pendaftaran seperti biasa
                                      handleJalurPendaftaranChange(e);
                                    }
                                  }}
                                  className="form-radio mr-2"
                                />
                                <span className="flex items-center">
                                  {(() => {
                                    // Cek apakah SD/MI
                                    const isSDMI = ['211', '212', '221', '222'].includes(String(formData.id_tipe_sekolah_asal)) ||
                                      ['211', '212', '221', '222'].includes(String(selectedTipeSekolah));

                                    // Cek status jadwal
                                    if (isSDMI && isPrestasiSMPJadwalExpired()) {
                                      return (
                                        <>
                                          <span className="text-gray-400">Prestasi</span>
                                          <span className="text-red-500 ml-1">(Tidak Aktif)</span>
                                        </>
                                      );
                                    }
                                    return <span>Prestasi</span>;
                                  })()
                                  }
                                </span>
                              </label>
                            )}

                          {/* Tampilkan jalur mutasi hanya jika bukan pra sekolah */}
                          {!isPraSekolah && (
                            <label className="flex items-center cursor-pointer">
                              <input
                                type="radio"
                                name="jalur_pendaftaran"
                                value="mutasi"
                                checked={formData.jalur_pendaftaran === "mutasi"}
                                onChange={(e) => {
                                  setFormData(prev => ({
                                    ...prev,
                                    id_jalur_pendaftaran: 3,
                                  }));
                                  // Cek apakah TK/RA
                                  const isTKRA = ['112', '122'].includes(String(formData.id_tipe_sekolah_asal)) ||
                                    ['112', '122'].includes(String(selectedTipeSekolah));

                                  // Cek apakah SD/MI
                                  const isSDMI = ['211', '212', '221', '222'].includes(String(formData.id_tipe_sekolah_asal)) ||
                                    ['211', '212', '221', '222'].includes(String(selectedTipeSekolah));

                                  // Cek status jadwal
                                  let isExpired = false;
                                  if (isTKRA) {
                                    isExpired = isMutasiTKJadwalExpired();
                                  } else if (isSDMI) {
                                    isExpired = isMutasiSDJadwalExpired();
                                  }

                                  // Jika jadwal sudah berakhir, tampilkan dialog peringatan
                                  if (isExpired) {
                                    setJalurExpiredName('Mutasi');
                                    setShowJalurExpiredDialog(true);
                                  } else {
                                    // Jika jadwal masih aktif, proses perubahan jalur pendaftaran seperti biasa
                                    handleJalurPendaftaranChange(e);
                                  }
                                }}
                                className="form-radio mr-2"
                              />
                              <span className="flex items-center">
                                {(() => {
                                  // Cek apakah TK/RA
                                  const isTKRA = ['112', '122'].includes(String(formData.id_tipe_sekolah_asal)) ||
                                    ['112', '122'].includes(String(selectedTipeSekolah));

                                  // Cek apakah SD/MI
                                  const isSDMI = ['211', '212', '221', '222'].includes(String(formData.id_tipe_sekolah_asal)) ||
                                    ['211', '212', '221', '222'].includes(String(selectedTipeSekolah));

                                  // Cek status jadwal
                                  if ((isTKRA && isMutasiTKJadwalExpired()) || (isSDMI && isMutasiSDJadwalExpired())) {
                                    return (
                                      <>
                                        <span className="text-gray-400">Mutasi</span>
                                        <span className="text-red-500 ml-1">(Tidak Aktif)</span>
                                      </>
                                    );
                                  }
                                  return <span>Mutasi</span>;
                                })()
                                }
                              </span>
                            </label>
                          )}

                          {/* Tampilkan jalur afirmasi hanya jika bukan pra sekolah */}
                          {!isPraSekolah && (
                            <label className="flex items-center cursor-pointer">
                              <input
                                type="radio"
                                name="jalur_pendaftaran"
                                value="afirmasi"
                                checked={formData.jalur_pendaftaran === "afirmasi"}
                                onChange={(e) => {
                                  setFormData(prev => ({
                                    ...prev,
                                    id_jalur_pendaftaran: 4,
                                  }));
                                  // Cek apakah TK/RA
                                  const isTKRA = ['112', '122'].includes(String(formData.id_tipe_sekolah_asal)) ||
                                    ['112', '122'].includes(String(selectedTipeSekolah));

                                  // Cek apakah SD/MI
                                  const isSDMI = ['211', '212', '221', '222'].includes(String(formData.id_tipe_sekolah_asal)) ||
                                    ['211', '212', '221', '222'].includes(String(selectedTipeSekolah));

                                  // Cek status jadwal
                                  let isExpired = false;
                                  if (isTKRA) {
                                    isExpired = isAfirmasiTKJadwalExpired();
                                  } else if (isSDMI) {
                                    isExpired = isAfirmasiSDJadwalExpired();
                                  }

                                  // Jika jadwal sudah berakhir, tampilkan dialog peringatan
                                  if (isExpired) {
                                    setJalurExpiredName('Afirmasi');
                                    setShowJalurExpiredDialog(true);
                                  } else {
                                    // Jika jadwal masih aktif, proses perubahan jalur pendaftaran seperti biasa
                                    handleJalurPendaftaranChange(e);
                                  }
                                }}
                                className="form-radio mr-2"
                              />
                              <span className="flex items-center">
                                {(() => {
                                  // Cek apakah TK/RA
                                  const isTKRA = ['112', '122'].includes(String(formData.id_tipe_sekolah_asal)) ||
                                    ['112', '122'].includes(String(selectedTipeSekolah));

                                  // Cek apakah SD/MI
                                  const isSDMI = ['211', '212', '221', '222'].includes(String(formData.id_tipe_sekolah_asal)) ||
                                    ['211', '212', '221', '222'].includes(String(selectedTipeSekolah));

                                  // Cek status jadwal
                                  if ((isTKRA && isAfirmasiTKJadwalExpired()) || (isSDMI && isAfirmasiSDJadwalExpired())) {
                                    return (
                                      <>
                                        <span className="text-gray-400">Afirmasi</span>
                                        <span className="text-red-500 ml-1">(Tidak Aktif)</span>
                                      </>
                                    );
                                  }
                                  return <span>Afirmasi</span>;
                                })()
                                }
                              </span>
                            </label>
                          )}

                          {/* Jalur reguler selalu ditampilkan */}
                          <label className="flex items-center cursor-pointer">
                            <input
                              type="radio"
                              name="jalur_pendaftaran"
                              value="reguler"
                              // Jika jadwal sudah berakhir, jangan centang meskipun formData.jalur_pendaftaran === "reguler"
                              checked={formData.jalur_pendaftaran === "reguler" && !isRegulerJadwalExpired()}
                              onChange={(e) => {
                                setFormData(prev => ({
                                  ...prev,
                                  id_jalur_pendaftaran: 5,
                                }));
                                // Cek status jadwal reguler
                                if (isRegulerJadwalExpired()) {
                                  // Jika jadwal sudah berakhir, tampilkan dialog peringatan
                                  setJalurExpiredName('Reguler');
                                  setShowJalurExpiredDialog(true);

                                  // Reset jalur pendaftaran jika sudah terpilih reguler
                                  if (formData.jalur_pendaftaran === "reguler") {
                                    setFormData(prev => ({
                                      ...prev,
                                      jalur_pendaftaran: '',
                                    }));
                                  }
                                } else {
                                  // Jika jadwal masih aktif, proses perubahan jalur pendaftaran seperti biasa
                                  handleJalurPendaftaranChange(e);
                                }
                              }}
                              className="form-radio mr-2"
                            />
                            <span className="flex items-center">
                              {isRegulerJadwalExpired() ? (
                                <>
                                  <span className="text-gray-400">Reguler</span>
                                  <span className="text-red-500 ml-1">(Tidak Aktif)</span>
                                </>
                              ) : (
                                <span>Reguler</span>
                              )}
                            </span>
                          </label>
                        </div>
                      </div>
                      <div className="flex flex-col md:flex-row md:items-start gap-2 md:gap-4">
                        <label className="w-full md:w-1/4 text-sm font-medium text-gray-700">
                          Tahun Lulus
                        </label>
                        <div className="w-full md:w-3/4">
                          <div className="flex flex-col">
                            <input
                              type="number"
                              id="tahun_lulus"
                              name="tahun_lulus"
                              value={formData.tahun_lulus}
                              onChange={handleChange}
                              min="2000"
                              max={new Date().getFullYear()}
                              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500"
                            />
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col md:flex-row md:items-start gap-2 md:gap-4">
                        <label className="w-full md:w-1/4 text-sm font-medium text-gray-700">
                          Pilihan Sekolah
                        </label>
                        <div className="w-full md:w-3/4">
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-sm font-medium text-gray-700">Daftar Sekolah Tujuan</span>
                          </div>

                          {/* Tampilkan daftar sekolah TK/RA jika jalur reguler dan tipe sekolah asal adalah Pra Sekolah */}
                          {isRegularPath && isPraSekolah ? (
                            <div className="flex flex-col gap-3">
                              {nearbySchools.length > 0 ? (
                                nearbySchools.map((school) => (
                                  <label key={school.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                                    <div className="flex items-center">
                                      <input
                                        type="checkbox"
                                        name="pilihan_sekolah"
                                        value={school.id}
                                        checked={isSchoolSelected(school.id)}
                                        onChange={() => handleSekolahChange(school.id)}
                                        className="form-checkbox mr-3 h-4 w-4 text-blue-500"
                                      />
                                      <span>{school.name}</span>
                                    </div>
                                    <span className="text-sm text-gray-500">{school.distance.toFixed(2)} KM</span>
                                  </label>
                                ))
                              ) : (
                                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                                  <p className="text-sm text-yellow-700">
                                    Belum ada TK/RA yang tersedia.
                                  </p>
                                </div>
                              )}
                            </div>
                          ) : (
                            /* Pilihan Sekolah untuk jalur lain */
                            <div className="flex flex-col gap-3">
                              {nearbySchools.length > 0 ? (
                                nearbySchools.map((school) => (
                                  <label key={school.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                                    <div className="flex items-center">
                                      <input
                                        type="checkbox"
                                        name="pilihan_sekolah"
                                        value={school.id}
                                        checked={isSchoolSelected(school.id)}
                                        onChange={() => handleSekolahChange(school.id)}
                                        className="form-checkbox mr-3 h-4 w-4 text-blue-500"
                                      />
                                      <span>{school.name}</span>
                                    </div>
                                    <span className="text-sm text-gray-500">{school.distance.toFixed(2)} KM</span>
                                  </label>
                                ))
                              ) : (
                                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                                  <p className="text-sm text-yellow-700">
                                    Belum ada sekolah yang tersedia.
                                  </p>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="w-full pt-4">
                      <SaveButton
                        type="submit"
                        onClick={handleSubmit}
                        disabled={formData.is_diterima || loading}
                      />
                    </div>
                  </div>
                </form>
              </Card>
            </main>

            <div className="mt-auto">
              <UserFooter />
            </div>
          </div>
        </div>

      </div>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />

      {/* Dialog untuk menampilkan pesan jalur pendaftaran tidak aktif */}
      {showJalurExpiredDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg p-8 max-w-md w-full">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Peringatan</h2>
            <p className="text-gray-600 mb-6">Pendaftaran Jalur {jalurExpiredName} sedang tidak aktif, silahkan pilih Jalur Pendaftaran yang lain</p>
            <div className="flex justify-end">
              <button
                onClick={() => setShowJalurExpiredDialog(false)}
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                Pilih Jalur Pendaftaran Lain
              </button>
            </div>
          </div>
        </div>
      )}
    </UserGuard>
  );
};

export default UserProfile;
