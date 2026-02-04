import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import Navbar from '../components/common/Navbar';
import Header from '../components/common/Header';
import Footer from '../components/common/Footer';
import { asset } from '../assets/asset';
import { FaTimesCircle, FaUser, FaUniversity, FaSearch } from 'react-icons/fa';
import Maps from '../components/element/Card/Maps';
import { calculateDistance, sortLocationsByDistance } from '../utils/distance';
import { SaveButton, ReloadButton } from '../components/element/Button/variant';
import { CheckboxField } from '../components/forms/FormsVariant/Forms';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { result } from 'lodash';
import moment from 'moment-timezone';

const SCHOOLS_DATA = [];

const BuatAkun = () => {
  const navigate = useNavigate();
  const [hasFormData, setHasFormData] = useState(true);
  const [isWargaBlitar, setIsWargaBlitar] = useState(true); // State untuk checkbox warga Blitar
  const [isCheckboxChecked, setIsCheckboxChecked] = useState(false);
  const [center, setCenter] = useState({ lat: -8.0952, lng: 112.1722 }); // Koordinat default Blitar
  const [coordinates, setCoordinates] = useState(null);
  const [address, setAddress] = useState('');
  const [gpsLokasi, setGpsLokasi] = useState('');
  const [mapType, setMapType] = useState('roadmap');
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [schoolDistances, setSchoolDistances] = useState([]);
  const [selectedSchool, setSelectedSchool] = useState(null);
  const [nik, setNik] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isDataVerified, setIsDataVerified] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [infoAkun, setInfoAkun] = useState(null);

  // Hapus definisi schoolDistancesMemo yang menyebabkan masalah
  // const schoolDistancesMemo = useMemo(() => {
  //   if (!coordinates) return [];
  //   return sortLocationsByDistance(SCHOOLS_DATA, coordinates);
  // }, [SCHOOLS_DATA, coordinates]);

  // Tambahkan useEffect untuk mengupdate schoolDistances saat coordinates berubah
  useEffect(() => {
    if (coordinates && SCHOOLS_DATA.length > 0) {
      const sortedLocations = sortLocationsByDistance(SCHOOLS_DATA, coordinates);
      setSchoolDistances(sortedLocations);
    }
  }, [coordinates, SCHOOLS_DATA]);

  // State untuk menyimpan opsi-opsi sekolah
  const [tipeSekolahOptions, setTipeSekolahOptions] = useState([]); // Opsi untuk tipe sekolah (TK/SD)
  const [sekolahOptions, setSekolahOptions] = useState([]); // Opsi untuk daftar sekolah
  const [selectedTipeSekolah, setSelectedTipeSekolah] = useState(''); // Tipe sekolah yang dipilih
  const [selectedManualTipeSekolah, setSelectedManualTipeSekolah] = useState(''); // Tipe sekolah manual yang dipilih
  const [isRegularPath, setIsRegularPath] = useState(false); // State untuk jalur reguler

  // State untuk menyimpan data sekolah
  const [sekolahList, setSekolahList] = useState([]);

  // State untuk Maps
  const [coordinatesMap, setCoordinatesMap] = useState(null);
  const [centerMap, setCenterMap] = useState({ lat: -8.0952, lng: 112.1722 }); // Koordinat default Blitar
  const [mapTypeMap, setMapTypeMap] = useState('roadmap');
  const [isMapLoadedMap, setIsMapLoadedMap] = useState(false);
  const [isLocatingMap, setIsLocatingMap] = useState(false);
  const [addressMap, setAddressMap] = useState('');

  // State untuk menyimpan opsi wilayah
  const [provinsiOptions, setProvinsiOptions] = useState([]);
  const [kabupatenKotaOptions, setKabupatenKotaOptions] = useState([]);
  const [kecamatanOptions, setKecamatanOptions] = useState([]);
  const [kelurahanOptions, setKelurahanOptions] = useState([]);

  // State untuk menyimpan daftar sekolah terdekat
  const [nearbySchools, setNearbySchools] = useState([]);

  // State untuk menyimpan info kuota sekolah
  const [kuotaSekolah, setKuotaSekolah] = useState({});

  // State untuk pencarian sekolah
  const [searchSekolah, setSearchSekolah] = useState('');
  const [showSekolahDropdown, setShowSekolahDropdown] = useState(false);
  const [formData, setFormData] = useState({
    // Data pribadi
    nik: '',
    nisn: '',
    nama_siswa: '',
    jenis_kelamin: 'LAKI-LAKI',
    tempat_lahir: '',
    tanggal_lahir: '',
    nama_ayah: '',
    nama_ibu: '',
    nomor_telepon: '',
    pernyataan: false,
    alamat: '',
    provinsi: '',
    kabupaten_kota: '',
    kecamatan: '',
    kelurahan_desa: '',
    id_provinsi: '',
    id_kabupaten_kota: '',
    id_kecamatan: '',
    id_kelurahan: '',
    latitude: '',
    longitude: '',
    id_tipe_sekolah_asal: '',
    id_sekolah_asal: '',
    sekolah_asal: '',
    pilihan_sekolah: [],
    tahun_lulus: new Date().getFullYear(),
    jalur_pendaftaran: ''
  });

  // State untuk mengontrol visibilitas jalur pendaftaran
  const [showJalurPendaftaran, setShowJalurPendaftaran] = useState(false);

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

  // State untuk menyimpan status jadwal luar Blitar
  const [isLuarBlitarScheduleActive, setIsLuarBlitarScheduleActive] = useState(false);

  // State untuk menyimpan jalur pendaftaran yang tersedia
  const [availableJalurPendaftaran, setAvailableJalurPendaftaran] = useState(['domisili']);

  // State untuk dialog pesan jadwal berakhir
  const [showJadwalExpiredDialog, setShowJadwalExpiredDialog] = useState(false);
  const [expiredJalurMessage, setExpiredJalurMessage] = useState('');

  useEffect(() => {
    if (formData.jalur_pendaftaran && selectedTipeSekolah) {
      console.log('Jalur pendaftaran berubah, memperbarui daftar sekolah...');
      const dummyEvent = { target: { value: selectedTipeSekolah } };
      handleTipeSekolahChange(dummyEvent);
    }
    setFormData(prev => ({
      ...prev,
      pilihan_sekolah: []
    }));
  }, [formData.jalur_pendaftaran]);

  useEffect(() => {
    if (formData.jalur_pendaftaran && selectedManualTipeSekolah) {
      console.log('Jalur pendaftaran berubah, memperbarui daftar sekolah...');
      const dummyEvent = { target: { value: selectedManualTipeSekolah } };
      handleManualTipeSekolahChange(dummyEvent);
    }
    setFormData(prev => ({
      ...prev,
      pilihan_sekolah: []
    }));
  }, [formData.jalur_pendaftaran]);
  selectedManualTipeSekolah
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
          // Simpan data jadwal ke state
          setJadwalDomisiliSD({
            tanggal_mulai: jadwalDomisiliSDData.tanggal_mulai,
            tanggal_selesai: jadwalDomisiliSDData.tanggal_selesai,
            id_jadwal_pendaftaran: jadwalDomisiliSDData.id_jadwal_pendaftaran,
            status: jadwalDomisiliSDData.status,
            event: jadwalDomisiliSDData.event
          });
          console.log('Jadwal pendaftaran Domisili SD (ID 1) ditemukan:', jadwalDomisiliSDData);
        } else {
          console.error('Jadwal Domisili SD dengan ID 1 tidak ditemukan');
        }

        // Cari jadwal dengan ID 9 (Pendaftaran PPDB jalur domisili jenjang SMP)
        const jadwalDomisiliSMPData = response.data.data.find(item => item.id_jadwal_pendaftaran === 9);

        if (jadwalDomisiliSMPData) {
          // Simpan data jadwal ke state
          setJadwalDomisiliSMP({
            tanggal_mulai: jadwalDomisiliSMPData.tanggal_mulai,
            tanggal_selesai: jadwalDomisiliSMPData.tanggal_selesai,
            id_jadwal_pendaftaran: jadwalDomisiliSMPData.id_jadwal_pendaftaran,
            status: jadwalDomisiliSMPData.status,
            event: jadwalDomisiliSMPData.event
          });
          console.log('Jadwal pendaftaran Domisili SMP (ID 9) ditemukan:', jadwalDomisiliSMPData);
        } else {
          console.error('Jadwal Domisili SMP dengan ID 9 tidak ditemukan');
        }

        // Cari jadwal dengan ID 15 (Pendaftaran Jalur Prestasi Tingkat SMP)
        const jadwalPrestasiSMPData = response.data.data.find(item => item.id_jadwal_pendaftaran === 15);

        if (jadwalPrestasiSMPData) {
          // Simpan data jadwal ke state
          setJadwalPrestasiSMP({
            tanggal_mulai: jadwalPrestasiSMPData.tanggal_mulai,
            tanggal_selesai: jadwalPrestasiSMPData.tanggal_selesai,
            id_jadwal_pendaftaran: jadwalPrestasiSMPData.id_jadwal_pendaftaran,
            status: jadwalPrestasiSMPData.status,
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

  // Fungsi untuk menangani perubahan input manual
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    // Jika ini adalah input sekolah_asal (kotak biru)
    if (name === 'sekolah_asal') {
      // Cek apakah tipe sekolah adalah Pra Sekolah (111)
      if (selectedManualTipeSekolah === '111') {
        // Jika Pra Sekolah, simpan nama sekolah di sekolah_asal
        setFormData(prev => ({
          ...prev,
          id_tipe_sekolah_asal: selectedManualTipeSekolah ? parseInt(selectedManualTipeSekolah) : null,
          id_sekolah_asal: null, // Kosongkan id_sekolah_asal
          sekolah_asal: value // Simpan nama sekolah di sekolah_asal
        }));
      } else {
        // Jika bukan Pra Sekolah, simpan nama sekolah di id_sekolah_asal
        setFormData(prev => ({
          ...prev,
          id_tipe_sekolah_asal: selectedManualTipeSekolah ? parseInt(selectedManualTipeSekolah) : null,
          id_sekolah_asal: value, // Simpan nama sekolah sebagai id_sekolah_asal
          sekolah_asal: '' // Kosongkan sekolah_asal
        }));
      }
    } else {
      // Untuk input lainnya
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleMapLoad = useCallback(() => {
    setIsMapLoaded(true);
  }, []);

  const handleMapCoordinateChange = useCallback((newCoords) => {
    setCoordinates(newCoords);
    setGpsLokasi(`${newCoords.lat}, ${newCoords.lng}`);
  }, []);

  const handleNikChange = (e) => {
    const value = e.target.value;
    setFormData(prev => ({
      ...prev,
      nik: value
    }));
    setNik(value); // Pastikan state nik juga diupdate
    setIsDataVerified(false);
    setCoordinates(null);
    setAddress('');
    setGpsLokasi('');
  };

  const handlePhoneChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  /**
   * Fungsi untuk memeriksa NIK dan mengisi form otomatis
   * - Mengambil data dari API dapodik
   * - Mengisi form dengan data yang ditemukan
   */
  const handlePeriksaNik = async () => {
    try {
      // Validasi NIK harus 16 digit
      if (nik.length !== 16) {
        toast.error(
          <div>
            <p>❌ Perhatian!</p>
            <p>NIK harus 16 digit</p>
          </div>,
          {
            autoClose: false,
            closeOnClick: true
          }
        );
        return;
      }

      setLoading(true);
      setError('');

      // Mengambil data dapodik dari API berdasarkan NIK
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/dapodik/find/${nik}`);
      const dapodikData = response.data;

      // Memperbarui state formData dengan data dari dapodik
      setFormData(prevData => ({
        ...prevData,
        nik: nik,
        nisn: dapodikData.nisn || '',
        nama_siswa: dapodikData.nama_siswa || '',
        jenis_kelamin: dapodikData.jenis_kelamin === 'L' ? 'LAKI-LAKI' : dapodikData.jenis_kelamin === 'P' ? 'PEREMPUAN' : '',
        tempat_lahir: dapodikData.tempat_lahir || '',
        tanggal_lahir: dapodikData.tanggal_lahir ? new Date(dapodikData.tanggal_lahir).toISOString().split('T')[0] : '',
        nama_ayah: dapodikData.nama_ayah || '',
        nama_ibu: dapodikData.nama_ibu || '',
        nomor_telepon: dapodikData.nomor_telepon || '',
        alamat: dapodikData.alamat_jalan || '',
        provinsi: dapodikData.nama_provinsi || '',
        kabupaten_kota: dapodikData.nama_kabupaten_kota || '',
        kecamatan: dapodikData.nama_kecamatan || '',
        kelurahan_desa: dapodikData.nama_kelurahan || '',
        id_provinsi: dapodikData.id_provinsi || '',
        id_kabupaten_kota: dapodikData.id_kabupaten_kota || '',
        id_kecamatan: dapodikData.id_kecamatan || '',
        id_kelurahan: dapodikData.id_kelurahan || '',
        latitude: dapodikData.latitude?.toString() || '',
        longitude: dapodikData.longitude?.toString() || '',
        tahun_lulus: new Date().getFullYear(),
      }));

      // Set data terverifikasi
      setIsDataVerified(true);

      // Tampilkan pesan sukses
      toast.success(
        <div>
          <p>✅ Berhasil!</p>
          <p>Data ditemukan dan form telah diisi</p>
        </div>,
        {
          autoClose: 3000,
          closeOnClick: true
        }
      );

    } catch (error) {
      setIsDataVerified(false);

      // Handle error 404 (data tidak ditemukan)
      if (error.response?.status === 404) {
        setError('Data dengan NIK tersebut tidak ditemukan');
        toast.error(
          <div>
            <p>❌ Perhatian!</p>
            <p>Data dengan NIK tersebut tidak ditemukan</p>
          </div>,
          {
            autoClose: false,
            closeOnClick: true
          }
        );
      } else {
        // Error lainnya
        setError('Terjadi kesalahan saat mencari data');
        toast.error(
          <div>
            <p>❌ Perhatian!</p>
            <p>Terjadi kesalahan saat mencari data</p>
          </div>,
          {
            autoClose: false,
            closeOnClick: true
          }
        );
      }
      console.error('Error saat mencari data:', error);
    } finally {
      setLoading(false);
    }
  };

  const validateNik = async () => {
    setLoading(true);
    setError('');

    try {
      if (process.env.NODE_ENV === 'development') {
        await new Promise(resolve => setTimeout(resolve, 1000));

        if (dummyData[nik]) {
          setShowForm(true);
          setFormData(dummyData[nik]);
          setError('');
        } else {
          setShowForm(false);
          setError('Data NIK tidak ditemukan');
        }
      } else {
        const response = await fetch(`${process.env.REACT_APP_API_URL}/api/siswa/validate-nik/${nik}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          }
        });

        const data = await response.json();

        if (response.ok) {
          setShowForm(true);
          setFormData(data.siswa);
          setError('');
        } else {
          setShowForm(false);
          setError(data.message || 'Data NIK tidak ditemukan');
        }
      }
    } catch (err) {
      console.error('Error validating NIK:', err);
      setError('Terjadi kesalahan saat memvalidasi NIK');
      setShowForm(false);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);

      // Variabel untuk melacak apakah validasi berhasil
      let isValid = true;
      let errorMessage = null;

      // Validasi data yang diperlukan
      if (!formData.latitude || !formData.longitude) {
        errorMessage = (
          <div>
            <p>❌ Perhatian!</p>
            <p>Lokasi belum ditentukan</p>
          </div>
        );
        isValid = false;
      }
      else if (!formData.pilihan_sekolah.length) {
        errorMessage = (
          <div>
            <p>❌ Error!</p>
            <p>Silakan pilih sekolah tujuan</p>
          </div>
        );
        isValid = false;
      }
      else if (!formData.id_sekolah_asal && !formData.sekolah_asal) {
        errorMessage = (
          <div>
            <p>❌ Error!</p>
            <p>Silakan pilih sekolah asal</p>
          </div>
        );
        isValid = false;
      }
      // Validasi password
      else if (formData.password && formData.konfirmasi_password && formData.password !== formData.konfirmasi_password) {
        errorMessage = (
          <div>
            <p>❌ Error!</p>
            <p>Password dan konfirmasi password tidak sama</p>
          </div>
        );
        isValid = false;
      }

      // Validasi data sebelum dikirim
      const requiredFields = {
        nik: 'NIK',
        nama_siswa: 'Nama Siswa',
        jenis_kelamin: 'Jenis Kelamin',
        tempat_lahir: 'Tempat Lahir',
        tanggal_lahir: 'Tanggal Lahir',
        nama_ayah: 'Nama Ayah',
        nama_ibu: 'Nama Ibu',
        nomor_telepon: 'Nomor Telepon',
        pernyataan: false,
        alamat: 'Alamat',
        id_provinsi: 'Provinsi',
        id_kabupaten_kota: 'Kabupaten/Kota',
        id_kecamatan: 'Kecamatan',
        id_kelurahan: 'Kelurahan/Desa',
        latitude: 'Latitude',
        longitude: 'Longitude',
        id_tipe_sekolah_asal: 'Tipe Sekolah Asal',
        id_sekolah_asal: 'Sekolah Asal',
        sekolah_asal: 'Sekolah Asal',
        pilihan_sekolah: 'Pilihan Sekolah',
        tahun_lulus: 'Tahun Lulus',
        jalur_pendaftaran: 'Jalur Pendaftaran'
      };

      // Cek field yang kosong
      const emptyFields = Object.entries(requiredFields)
        .filter(([key]) => {
          const value = formData[key];

          // Penanganan khusus untuk sekolah_asal dan id_sekolah_asal
          if (key === 'sekolah_asal' || key === 'id_sekolah_asal') {
            // Jika salah satu dari id_sekolah_asal atau sekolah_asal sudah terisi, maka keduanya dianggap valid
            return formData['id_sekolah_asal'] === null &&
              (formData['sekolah_asal'] === undefined || formData['sekolah_asal'] === null || formData['sekolah_asal'].toString().trim() === '');
          }

          // Cek apakah nilai ada dan bukan string kosong
          return value === undefined || value === null || value.toString().trim() === '';
        })
        .map(([key, label]) => {
          // Jika field adalah sekolah_asal atau id_sekolah_asal, tampilkan hanya "Sekolah Asal" sekali
          if (key === 'sekolah_asal' || key === 'id_sekolah_asal') {
            return 'Sekolah Asal';
          }
          return label;
        });

      // Hapus duplikat dari array emptyFields (jika ada)
      const uniqueEmptyFields = [...new Set(emptyFields)];

      if (uniqueEmptyFields.length > 0 && isValid) {
        console.log('Field yang kosong:', uniqueEmptyFields);
        errorMessage = (
          <div>
            <p>❌ Error!</p>
            <p>Mohon lengkapi data berikut:</p>
            <ul className="mt-2 list-disc list-inside">
              {uniqueEmptyFields.map((field) => (
                <li key={field} className="text-sm">{field}</li>
              ))}
            </ul>
          </div>
        );
        isValid = false;
      }

      // Tampilkan pesan error jika validasi gagal
      if (!isValid) {
        toast.error(errorMessage, {
          autoClose: false,
          closeOnClick: true
        });
        setLoading(false);
      }
      else {
        // Ambil jarak dari data sekolah terdekat yang sudah dihitung sebelumnya
        const selectedSchools = nearbySchools.filter(school => formData.pilihan_sekolah.includes(school.id));
        const distances = selectedSchools.map(school => school.distance);

        // Konversi data ke format yang sesuai
        const pendaftaranData = {
          // Data pribadi siswa
          nik: nik.trim(), // Gunakan state nik langsung
          nisn: (formData.nisn || '').trim(),
          nama_siswa: formData.nama_siswa.trim(),
          id_jenis_kelamin: formData.jenis_kelamin === 'LAKI-LAKI' ? 1 : 2,
          tempat_lahir: formData.tempat_lahir.trim(),
          tanggal_lahir: formData.tanggal_lahir,
          nama_ayah: formData.nama_ayah.trim(),
          nama_ibu: formData.nama_ibu.trim(),
          nomor_telepon: formData.nomor_telepon.trim(),

          // Data alamat dan wilayah administratif
          alamat: formData.alamat.trim(),
          id_provinsi: parseInt(formData.id_provinsi),
          id_kabupaten_kota: parseInt(formData.id_kabupaten_kota),
          id_kecamatan: parseInt(formData.id_kecamatan),
          id_kelurahan: parseInt(formData.id_kelurahan),
          latitude: formData.latitude ? parseFloat(formData.latitude) : null,
          longitude: formData.longitude ? parseFloat(formData.longitude) : null,

          // Data sekolah
          id_tipe_sekolah_asal: formData.id_tipe_sekolah_asal ? parseInt(formData.id_tipe_sekolah_asal) : null, // Konversi ke integer jika ada nilai
          id_sekolah_asal: formData.id_sekolah_asal ? parseInt(formData.id_sekolah_asal) : null,
          sekolah_asal: formData.sekolah_asal ? formData.sekolah_asal.trim() : null,
          tahun_lulus: formData.tahun_lulus || null,
          id_jalur_pendaftaran: formData.jalur_pendaftaran === 'domisili' ? 1 :
            formData.jalur_pendaftaran === 'prestasi' ? 2 :
              formData.jalur_pendaftaran === 'mutasi' ? 3 :
                formData.jalur_pendaftaran === 'afirmasi' ? 4 :
                  formData.jalur_pendaftaran === 'reguler' ? 5 : null,
          sesuai_titik_dapodik: 1
        };

        // Tambahkan data pilihan sekolah (maksimal 3 pilihan)
        if (selectedSchools.length > 0) {
          // Pilihan sekolah 1 (utama)
          pendaftaranData.id_sekolah_tujuan_1 = parseInt(selectedSchools[0].id);
          pendaftaranData.jarak_sekolah_tujuan_1 = parseFloat(selectedSchools[0].distance);

          // Untuk kompatibilitas dengan kode lama
          pendaftaranData.id_sekolah_tujuan = parseInt(selectedSchools[0].id);

          // Pilihan sekolah 2 (jika ada)
          if (selectedSchools.length > 1) {
            pendaftaranData.id_sekolah_tujuan_2 = parseInt(selectedSchools[1].id);
            pendaftaranData.jarak_sekolah_tujuan_2 = parseFloat(selectedSchools[1].distance);
          }

          // Pilihan sekolah 3 (jika ada)
          if (selectedSchools.length > 2) {
            pendaftaranData.id_sekolah_tujuan_3 = parseInt(selectedSchools[2].id);
            pendaftaranData.jarak_sekolah_tujuan_3 = parseFloat(selectedSchools[2].distance);
          }
        }

        // Debug: tampilkan data yang akan dikirim
        console.log('Data yang akan dikirim:', pendaftaranData);

        try {
          // Kirim data ke API
          const response = await fetch(`${import.meta.env.VITE_API_URL}/pendaftaran`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(pendaftaranData)
          });

          // Log response headers dan status
          console.log('Response status:', response.status);
          console.log('Response headers:', Object.fromEntries(response.headers.entries()));

          const responseData = await response.json();
          console.log('Response data (formatted):', JSON.stringify(responseData, null, 2));

          if (!response.ok) {
            // Log error detail
            console.error('Error dari server:', {
              status: response.status,
              statusText: response.statusText,
              data: responseData
            });

            // Tampilkan pesan error dari backend dengan detail lebih lengkap
            toast.error(
              <div>
                <p>❌ Error!</p>
                <p>{responseData.message || 'Gagal mengirim data pendaftaran'}</p>
                {responseData.errors && (
                  <ul className="mt-2 list-disc list-inside">
                    {Object.entries(responseData.errors).map(([field, error]) => (
                      <li key={field} className="text-sm">
                        {error}
                      </li>
                    ))}
                  </ul>
                )}
              </div>,
              {
                autoClose: false,
                closeOnClick: true
              }
            );
            return;
          }

          // Tampilkan pesan sukses
          toast.success(
            <div>
              <p>✅ Berhasil!</p>
              <p>Pendaftaran berhasil disimpan</p>
            </div>
          );

          // Simpan informasi akun dari response API
          if (responseData.data && responseData.data.user) {
            const userData = responseData.data.user;
            setInfoAkun({
              username: userData.username,
              password: userData.password
            });
            console.log('Info akun diset:', {
              username: userData.username,
              password: userData.password
            });
          }

          // Set success state ke true untuk menampilkan pesan sukses
          setIsSuccess(true);

          // Reset form dan state
          setFormData({
            nik: '',
            nisn: '',
            nama_siswa: '',
            jenis_kelamin: '',
            tempat_lahir: '',
            tanggal_lahir: '',
            nama_ayah: '',
            nama_ibu: '',
            nomor_telepon: '',
            alamat: '',
            id_provinsi: '',
            id_kabupaten_kota: '',
            id_kecamatan: '',
            id_kelurahan: '',
            latitude: '',
            longitude: '',
            id_tipe_sekolah_asal: '',
            id_sekolah_asal: '',
            sekolah_asal: '',
            pilihan_sekolah: [],
            tahun_lulus: '',
            pernyataan: false,
            jalur_pendaftaran: ''
          });

        } catch (error) {
          console.error('Error saat mengirim data pendaftaran:', error);
          toast.error(
            <div>
              <p>❌ Perhatian!</p>
              <p>Gagal menyimpan data pendaftaran</p>
            </div>,
            {
              autoClose: false,
              closeOnClick: true
            }
          );
        } finally {
          setLoading(false);
        }
      }
    } catch (error) {
      console.error('Error saat mengirim data pendaftaran:', error);
      toast.error(
        <div>
          <p>❌ Perhatian!</p>
          <p>Gagal menyimpan data pendaftaran</p>
        </div>,
        {
          autoClose: false,
          closeOnClick: true
        }
      );
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    setIsSuccess(false);
    setIsDataVerified(false);
    setNik('');
    setFormData({});
  };

  useEffect(() => {
    console.log('Data form saat ini:', formData);
  }, [formData]);

  useEffect(() => {
    console.log('Koordinat saat ini:', coordinates);
    console.log('Alamat saat ini:', address);
  }, [coordinates, address]);

  // Fungsi untuk mendapatkan detail lokasi dari koordinat
  const getLocationDetails = useCallback(async (lat, lng) => {
    try {
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${import.meta.env.VITE_GOOGLE_MAPS_API_KEY}`
      );
      const data = await response.json();

      if (data.status === 'OK') {
        const result = data.results[0];
        const addressComponents = result.address_components;

        // Mencari komponen alamat
        const getComponent = (type) => {
          const component = addressComponents.find(comp => comp.types.includes(type));
          return component ? component.long_name : '';
        };

        // Update formData dengan data lokasi
        setFormData(prev => ({
          ...prev,
          kelurahan_desa: getComponent('administrative_area_level_4') || getComponent('sublocality_level_1'),
          kecamatan: getComponent('administrative_area_level_3') || getComponent('sublocality'),
          kabupaten_kota: getComponent('administrative_area_level_2'),
          provinsi: getComponent('administrative_area_level_1'),
          latitude: lat.toString(),
          longitude: lng.toString()
        }));

        // Update alamat lengkap
        setAddress(result.formatted_address);
      }
    } catch (error) {
      console.error('Error getting location details:', error);
      toast.error('Terjadi kesalahan saat mengambil detail lokasi');
    }
  }, []);

  // Fungsi untuk mencari lokasi berdasarkan alamat
  const handleSearchLocation = async () => {
    try {
      const address = gpsLokasi;

      if (!address) {
        toast.error('Silakan pilih alamat lengkap terlebih dahulu');
      } else {
        // Menggunakan Geocoding API untuk mendapatkan koordinat
        const response = await fetch(
          `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${import.meta.env.VITE_GOOGLE_MAPS_API_KEY}`
        );

        const data = await response.json();

        if (data.status === 'OK' && data.results.length > 0) {
          const { lat, lng } = data.results[0].geometry.location;

          // Update koordinat untuk marker
          setCoordinatesMap({ lat, lng });

          // Update center map ke lokasi yang ditemukan
          setCenter({ lat, lng });

          // Update formData dengan koordinat baru
          setFormData(prev => ({
            ...prev,
            latitude: lat.toString(),
            longitude: lng.toString()
          }));

          // toast.success('Lokasi ditemukan!');
        } else {
          toast.error('Lokasi tidak ditemukan, silakan coba alamat lain');
        }
      }
    } catch (error) {
      console.error('Error searching location:', error);
      toast.error('Terjadi kesalahan saat mencari lokasi');
    }
  };

  const mapMarkers = useMemo(() => {
    return schoolDistances.map(school => ({
      id: school.id,
      position: school.coordinates,
      title: `${school.name} (${school.distance.toFixed(2)} km)`,
      distance: school.distance
    }));
  }, [schoolDistances]);

  // Mempersiapkan marker sekolah
  const schoolMarkers = useMemo(() => {
    return SCHOOLS_DATA.map(school => ({
      id: school.id,
      position: school.coordinates,
      title: school.name
    }));
  }, []);

  // Effect untuk update coordinates dari formData
  useEffect(() => {
    if (formData.latitude && formData.longitude) {
      setCoordinatesMap({
        lat: parseFloat(formData.latitude),
        lng: parseFloat(formData.longitude)
      });
    }
  }, [formData.latitude, formData.longitude]);

  // Effect untuk update address
  useEffect(() => {
    if (formData.alamat) {
      setAddressMap(formData.alamat);
    }
  }, [formData.alamat]);

  const handleMapLoadMap = useCallback(() => {
    setIsMapLoadedMap(true);
  }, []);

  const handleMapClickMap = useCallback((e) => {
    const lat = e.latLng.lat();
    const lng = e.latLng.lng();

    // Update coordinates untuk marker
    setCoordinatesMap({ lat, lng });

    // Update formData
    setFormData(prev => ({
      ...prev,
      latitude: lat.toString(),
      longitude: lng.toString()
    }));

    // Reverse geocoding untuk mendapatkan alamat
    if (window.google && window.google.maps) {
      const geocoder = new window.google.maps.Geocoder();
      geocoder.geocode({ location: { lat, lng } }, (results, status) => {
        if (status === 'OK' && results[0]) {
          const newAddress = results[0].formatted_address;
          setAddressMap(newAddress);
          setFormData(prev => ({
            ...prev,
            alamat: newAddress,
            gps_lokasi: `${lat}, ${lng}`
          }));
        }
      });
    }
  }, []);

  const containerStyleMap = {
    width: '100%',
    height: '400px',
    marginTop: '1rem'
  };

  const areaOptionsMap = {
    clickable: false,
    visible: true,
    editable: false,
    draggable: false,
  };

  // Fungsi untuk membuat string alamat lengkap
  const getFormattedAddress = useCallback(() => {
    const parts = [];

    if (formData.kelurahan_desa) parts.push(formData.kelurahan_desa);
    if (formData.kecamatan) parts.push(formData.kecamatan);
    if (formData.kabupaten_kota) parts.push(formData.kabupaten_kota);
    if (formData.provinsi) parts.push(formData.provinsi);

    return parts.join(' ') || '';
  }, [formData.kelurahan_desa, formData.kecamatan, formData.kabupaten_kota, formData.provinsi]);

  // Effect untuk update gpsLokasi saat data wilayah berubah
  useEffect(() => {
    // Cek apakah alamat berasal dari dropdown manual (bukan warga Blitar)
    const isManualSelection = formData.kabupaten_kota && formData.kabupaten_kota !== 'Kabupaten Blitar' && formData.kabupaten_kota !== 'Kota Blitar';

    // Jika alamat dipilih manual, tidak perlu memformat gpsLokasi
    if (isManualSelection) {
      // Biarkan gpsLokasi seperti apa adanya
      return;
    }

    // Jika alamat dari warga Blitar, format alamat seperti biasa
    setGpsLokasi(getFormattedAddress());
  }, [formData.kelurahan_desa, formData.kecamatan, formData.kabupaten_kota, formData.provinsi, getFormattedAddress]);

  useEffect(() => {
    if (coordinates) {
      getLocationDetails(coordinates.lat, coordinates.lng);
    }
  }, [coordinates, getLocationDetails]);

  // useEffect(() => {
  //   if (nik && initialDummyData[nik]) {
  //     const data = initialDummyData[nik];
  //     setFormData(data);

  //     // Update koordinat dan center map
  //     if (data.coordinates) {
  //       setCoordinates(data.coordinates);
  //       setCenter(data.coordinates);
  //     }

  //     // Update alamat dan GPS lokasi
  //     if (data.address) {
  //       setAddress(data.address);
  //       setGpsLokasi(data.address);
  //     }
  //   }
  // }, [nik]);

  // useEffect(() => {
  //   if (nik && dummyData[nik]?.coordinates) {
  //     setCoordinates(dummyData[nik].coordinates);
  //     setCenter(dummyData[nik].coordinates);
  //   }
  // }, [nik, dummyData]);

  // Effect untuk memeriksa jadwal pendaftaran
  useEffect(() => {
    const checkScheduleValidity = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/jadwal-pendaftaran`);

        if (response.data && response.data.data) {
          // Cari jadwal dengan ID 21 (Pendaftaran Domisili Luar Kabupaten Blitar)
          const schedule = response.data.data.find(item =>
            item.id_jadwal_pendaftaran === 21 &&
            item.status === 1 &&
            new Date(item.tanggal_mulai) <= new Date() &&
            new Date(item.tanggal_selesai) >= new Date()
          );

          // Update state berdasarkan keberadaan jadwal
          setIsLuarBlitarScheduleActive(!!schedule);
          console.log('Jadwal pendaftaran luar Blitar aktif:', !!schedule);
        }
      } catch (error) {
        console.error('Error memeriksa jadwal pendaftaran:', error);
        setIsLuarBlitarScheduleActive(false);
      }
    };

    checkScheduleValidity();

    // Set interval untuk memeriksa jadwal setiap 30 detik
    const intervalId = setInterval(() => {
      checkJadwalStatus();
    }, 30000);

    // Bersihkan interval saat komponen unmount
    return () => clearInterval(intervalId);
  }, []);

  /**
   * Fungsi untuk mengambil data tipe sekolah dari API
   * - Mengambil data saat komponen pertama kali dimuat
   * - Mengubah format data untuk dropdown
   * - Menangani error jika gagal mengambil data
   */
  useEffect(() => {
    const fetchTipeSekolah = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/tipe-sekolah`);
        // Buat array dengan opsi tipe sekolah yang diminta
        const customTipeSekolah = [
          { value: '111', label: 'Pra Sekolah' },
          { value: '112', label: 'TK' },
          { value: '122', label: 'RA' },
          { value: '211', label: 'SDN' },
          { value: '212', label: 'SDS' },
          { value: '221', label: 'MIN' },
          { value: '222', label: 'MIS' }
        ];

        setTipeSekolahOptions(customTipeSekolah);
      } catch (error) {
        console.error('Error fetching tipe sekolah:', error);
        toast.error('Gagal mengambil data tipe sekolah');

        // Fallback jika API gagal: tetap tampilkan opsi yang diminta
        const fallbackOptions = [
          { value: '111', label: 'Pra Sekolah' },
          { value: '112', label: 'TK' },
          { value: '122', label: 'RA' },
          { value: '211', label: 'SDN' },
          { value: '212', label: 'SDS' },
          { value: '221', label: 'MIN' },
          { value: '222', label: 'MIS' }
        ];
        setTipeSekolahOptions(fallbackOptions);
      }
    };

    fetchTipeSekolah();
  }, []);

  /**
   * Effect untuk mengambil data sekolah asal berdasarkan tipe
   * - Dipanggil saat tipe sekolah berubah
   * - Mengosongkan daftar sekolah jika tidak ada tipe yang dipilih
   * - Mengubah format data untuk dropdown
   */
  useEffect(() => {
    const fetchSekolahAsal = async () => {
      try {
        if (selectedTipeSekolah) {
          if (selectedTipeSekolah === '111') {
            console.log('Tipe sekolah 111 (Pra Sekolah) dipilih, tidak perlu mengambil data dari API');
            return;
          }

          const response = await axios.get(`${import.meta.env.VITE_API_URL}/sekolah/tipe/${selectedTipeSekolah}`);

          if (response.data && response.data.length > 0) {
            // Ubah format data untuk dropdown
            const options = response.data.map(item => ({
              value: item.id_sekolah.toString(),
              label: item.nama
            }));
            setSekolahOptions(options);
          } else {
            setSekolahOptions([]);
          }
        } else {
          setSekolahOptions([]);
        }
      } catch (error) {
        console.error('Error mengambil data sekolah:', error);
        setSekolahOptions([]);
      }
    };

    fetchSekolahAsal();
  }, [selectedTipeSekolah]);

  /**
   * Handler untuk perubahan tipe sekolah
   * - Mengupdate state tipe sekolah yang dipilih
   * - Mereset pilihan sekolah di formData
   * - Reset popup jadwal berakhir
   */
  const handleTipeSekolahChange = async (e) => {
    const selectedValue = e.target.value;
    console.log('Selected Tipe Sekolah:', selectedValue);
    setSelectedTipeSekolah(selectedValue);

    // Reset popup jadwal berakhir
    setShowJadwalExpiredDialog(false);

    // Tampilkan jalur pendaftaran jika sekolah asal dipilih
    setShowJalurPendaftaran(!!selectedValue);

    // Reset dan update formData ketika tipe sekolah berubah
    setFormData(prev => {
      console.log('Previous FormData:', prev);
      const newFormData = {
        ...prev,
        id_tipe_sekolah_asal: selectedValue ? parseInt(selectedValue) : null, // Konversi ke integer jika ada nilai
        pilihan_sekolah: [],
        // jalur_pendaftaran: '' // Reset jalur pendaftaran ke kosong
      };

      // Jika tipe sekolah adalah Pra Sekolah (111), set jalur pendaftaran ke reguler jika jadwal aktif
      if (selectedValue === '111') {
        // Periksa status jadwal reguler terlebih dahulu
        const regulerExpired = isRegulerJadwalExpired();
        console.log('Status jadwal reguler untuk Pra Sekolah:', { regulerExpired });

        if (!regulerExpired) {
          // Jadwal reguler masih aktif, set jalur pendaftaran ke reguler
          newFormData.jalur_pendaftaran = 'reguler';
        } else {
          // Jadwal reguler sudah berakhir, biarkan jalur pendaftaran kosong
          newFormData.jalur_pendaftaran = '';
          // Set flag untuk menampilkan dialog peringatan setelah state diupdate
          setTimeout(() => {
            setExpiredJalurMessage('Pendaftaran Jalur Reguler sedang tidak aktif. Silahkan coba lagi nanti.');
            setShowJadwalExpiredDialog(true);
          }, 100);
        }
      }

      console.log('New FormData after tipe sekolah change:', newFormData);
      return newFormData;
    });

    // Jika tipe sekolah adalah TK (112) atau RA (122) dan jadwal dengan ID 1 aktif,
    // set jalur pendaftaran ke domisili dan sambungkan dengan jadwal
    if (selectedValue === '112' || selectedValue === '122') {
      const currentTime = moment();
      const startTime = moment(jadwalDomisiliSD.tanggal_mulai);
      const endTime = moment(jadwalDomisiliSD.tanggal_selesai);

      if (jadwalDomisiliSD.id_jadwal_pendaftaran === 1 && currentTime.isBetween(startTime, endTime, null, '[]')) {
        console.log('Jadwal pendaftaran jalur domisili jenjang SD aktif');
        setFormData(prev => ({
          ...prev,
          // jalur_pendaftaran: 'domisili'
        }));
      } else {
        setFormData(prev => ({
          ...prev,
          jalur_pendaftaran: ''
        }));
      }
    }

    if (selectedValue) {
      let tipeToFetch;

      // Jika tipe sekolah adalah Pra Sekolah (111), tampilkan hanya TK (112) dan RA (122)
      if (selectedValue === '111') {
        tipeToFetch = ['112', '122']; // TK dan RA
      }
      // // Jalur Domisili (default)
      // else if (['112', '122'].includes(selectedValue)) {
      //   // Jika TK (112) atau RA (122), tampilkan SD Negeri (211) dan SD Swasta (212)
      //   tipeToFetch = ['211', '212']; // SDN dan SDS
      // } else if (['211', '212', '221', '222'].includes(selectedValue)) {
      //   // Jika SD/MI (211, 212, 221, 222), tampilkan SMP Negeri (311) dan SMP Swasta (312)
      //   tipeToFetch = ['311', '312']; // SMPN dan SMPS
      // } else {
      //   // Untuk jalur lain, gunakan logika default yang sudah ada
      //   tipeToFetch = selectedValue === '112' ? '211'
      //     : selectedValue === '122' ? '211'
      //       : ['211', '212', '221', '222'].includes(selectedValue) ? '311'
      //         : selectedValue;
      // }

      // Jalur Domisili
      if (formData.jalur_pendaftaran === 'domisili') {
        // Jika TK (112) atau RA (122), tampilkan SD Negeri (211) dan SD Swasta (212)
        if (['112', '122'].includes(selectedValue)) {
          tipeToFetch = ['211', '212']; // SDN dan SDS
        }
        // Jika SD/MI (211, 212, 221, 222), tampilkan SMP Negeri (311) dan SMP Swasta (312)
        else if (['211', '212', '221', '222'].includes(selectedValue)) {
          tipeToFetch = ['311', '312']; // SMPN dan SMPS
        } else {
          tipeToFetch = selectedValue;
        }
      }
      // Jalur Prestasi
      else if (formData.jalur_pendaftaran === 'prestasi') {
        // Jika TK (112) atau RA (122), tampilkan MI Negeri (221) dan MI Swasta (222)
        if (['112', '122'].includes(selectedValue)) {
          tipeToFetch = ['221', '222']; // MIN dan MIS
        }
        // Jika SD/MI (211, 212, 221, 222), tampilkan SMPN, SMPS, MTSN, dan MTSS
        else if (['211', '212', '221', '222'].includes(selectedValue)) {
          tipeToFetch = ['311', '312', '321', '322']; // SMPN, SMPS, MTSN, dan MTSS
        } else {
          tipeToFetch = selectedValue;
        }
      }
      // Jalur Mutasi
      else if (formData.jalur_pendaftaran === 'mutasi') {
        // Jika TK (112) atau RA (122), tampilkan SD Negeri (211) dan SD Swasta (212)
        if (['112', '122'].includes(selectedValue)) {
          tipeToFetch = ['211', '212']; // SDN dan SDS
        }
        // Jika SD/MI (211, 212, 221, 222), tampilkan SMP Negeri (311) dan SMP Swasta (312)
        else if (['211', '212', '221', '222'].includes(selectedValue)) {
          tipeToFetch = ['311', '312']; // SMPN dan SMPS
        } else {
          tipeToFetch = selectedValue;
        }
      }
      // Jalur Afirmasi
      else if (formData.jalur_pendaftaran === 'afirmasi') {
        // Jika TK (112) atau RA (122), tampilkan SD Negeri (211), SD Swasta (212), MI Negeri (221) dan MI Swasta (222)
        if (['112', '122'].includes(selectedValue)) {
          tipeToFetch = ['211', '212', '221', '222']; // SDN, SDS, MIN, dan MIS
        }
        // Jika SD/MI (211, 212, 221, 222), tampilkan SMPN, SMPS, MTSN, dan MTSS
        else if (['211', '212', '221', '222'].includes(selectedValue)) {
          tipeToFetch = ['311', '312', '321', '322']; // SMPN, SMPS, MTSN, dan MTSS
        } else {
          tipeToFetch = selectedValue;
        }
      }
      // Jalur Reguler
      else if (formData.jalur_pendaftaran === 'reguler') {
        // Jika Pra Sekolah (111), tampilkan TK (112) dan RA (122)
        if (selectedValue === '111') {
          tipeToFetch = ['112', '122']; // TK dan RA
        }
        // Jika TK (112) atau RA (122), tampilkan SD Swasta (212)
        else if (['112', '122'].includes(selectedValue)) {
          tipeToFetch = ['212']; // SDS
        }
        // Jika SD/MI (211, 212, 221, 222), tampilkan SMP Swasta (312)
        else if (['211', '212', '221', '222'].includes(selectedValue)) {
          tipeToFetch = ['312']; // SMPS
        } else {
          tipeToFetch = selectedValue;
        }
      }

      console.log('Tipe to Fetch:', tipeToFetch);

      // Jika tipeToFetch adalah array, ambil data untuk setiap tipe
      if (Array.isArray(tipeToFetch)) {
        let allSchools = [];

        for (const tipe of tipeToFetch) {
          const response = await axios.get(`${import.meta.env.VITE_API_URL}/sekolah/tipe/${tipe}`);
          if (response.data && response.data.length > 0) {
            const filteredSekolah = response.data.map(school => ({
              id: school.id_sekolah,
              name: school.nama,
              tipe: tipe, // simpan tipe
              distance: calculateDistance(
                formData.latitude || center.lat,
                formData.longitude || center.lng,
                school.latitude,
                school.longitude
              )
            }));
            allSchools = [...allSchools, ...filteredSekolah];
          }
        }

        // Urutkan: prioritas ke yang tipe-nya berakhiran 1, lalu berdasarkan jarak
        allSchools.sort((a, b) => {
          const aEndsWith1 = a.tipe.toString().endsWith('1') ? 0 : 1;
          const bEndsWith1 = b.tipe.toString().endsWith('1') ? 0 : 1;

          if (aEndsWith1 !== bEndsWith1) {
            return aEndsWith1 - bEndsWith1; // yang berakhiran 1 duluan
          }

          return a.distance - b.distance; // jika sama, urutkan berdasarkan jarak
        });

        setNearbySchools(allSchools);
      } else {
        await fetchSekolahByTipe(tipeToFetch);
      }
    } else {
      setNearbySchools([]);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (name === 'isWargaBlitar') {
      handleWargaBlitarChange(e);
    } else {
      setFormData(prevData => ({
        ...prevData,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
  };

  const handleJalurPendaftaranChange = (e) => {
    const { name, value } = e.target;

    // Cek apakah jalur pendaftaran adalah reguler
    const isRegular = value === 'reguler';
    setIsRegularPath(isRegular);

    // Update state formData langsung untuk semua jalur
    setFormData(prevData => ({
      ...prevData,
      [name]: value
    }));

    // Jika jalur domisili dipilih, cek jadwal setelah update state
    if (value === 'domisili') {
      // Paksa pengecekan jadwal terbaru
      checkJadwalStatus().then(() => {
        // Setelah mendapatkan data jadwal terbaru, cek apakah jadwal sedang tidak aktif
        if (isDomisiliJadwalExpired()) {
          // Tampilkan dialog pesan jadwal berakhir
          setExpiredJalurMessage('Pendaftaran Jalur Domisili sedang tidak aktif, silahkan pilih Jalur Pendaftaran yang lain');
          setShowJadwalExpiredDialog(true);

          // Reset jalur pendaftaran ke kosong
          setFormData(prevData => ({
            ...prevData,
            jalur_pendaftaran: ''
          }));
        }
      });
    }
    // Jika jalur prestasi dipilih, cek jadwal setelah update state
    else if (value === 'prestasi') {
      console.log('Jalur prestasi dipilih');

      // Jika tipe sekolah adalah Pra Sekolah (111), ubah ke tipe sekolah lain
      const isPraSekolah = selectedTipeSekolah === '111' || selectedManualTipeSekolah === '111';
      if (isPraSekolah) {
        console.log('Tipe sekolah Pra Sekolah tidak bisa memilih jalur prestasi');
        // Reset pilihan jalur
        setFormData(prevData => ({
          ...prevData,
          jalur_pendaftaran: ''
        }));

        // Tampilkan pesan peringatan
        setExpiredJalurMessage('Tipe sekolah Pra Sekolah hanya bisa memilih jalur Reguler. Silahkan pilih tipe sekolah lain untuk jalur Prestasi.');
        setShowJadwalExpiredDialog(true);
        return;
      }

      // Paksa pengecekan jadwal terbaru
      checkJadwalStatus().then(() => {
        // Setelah mendapatkan data jadwal terbaru, cek apakah jadwal belum aktif
        const isSDMI = ['211', '212', '221', '222'].includes(selectedTipeSekolah) || ['211', '212', '221', '222'].includes(selectedManualTipeSekolah);

        if (isPrestasiSMPJadwalExpired() && isSDMI) {
          // Tampilkan dialog pesan jadwal berakhir
          setExpiredJalurMessage('Pendaftaran Jalur Prestasi untuk Sekolah SD sedang tidak aktif, silahkan pilih Jalur Pendaftaran yang lain');
          setShowJadwalExpiredDialog(true);

          // Reset jalur pendaftaran ke kosong
          setFormData(prevData => ({
            ...prevData,
            jalur_pendaftaran: ''
          }));
        }
      });
    }

    // Jika jalur mutasi dipilih, cek jadwal setelah update state
    else if (value === 'mutasi') {
      console.log('Jalur mutasi dipilih');

      // Jika tipe sekolah adalah Pra Sekolah (111), ubah ke tipe sekolah lain
      const isPraSekolah = selectedTipeSekolah === '111' || selectedManualTipeSekolah === '111';
      if (isPraSekolah) {
        console.log('Tipe sekolah Pra Sekolah tidak bisa memilih jalur mutasi');
        // Reset pilihan jalur
        setFormData(prevData => ({
          ...prevData,
          jalur_pendaftaran: ''
        }));

        // Tampilkan pesan peringatan
        setExpiredJalurMessage('Tipe sekolah Pra Sekolah hanya bisa memilih jalur Reguler. Silahkan pilih tipe sekolah lain untuk jalur Mutasi.');
        setShowJadwalExpiredDialog(true);
        return;
      }

      // Update state formData untuk jalur mutasi (tambahan untuk memastikan update)
      setFormData(prevData => ({
        ...prevData,
        jalur_pendaftaran: 'mutasi'
      }));

      // Paksa pengecekan jadwal terbaru
      checkJadwalStatus().then(() => {
        // Setelah mendapatkan data jadwal terbaru, cek apakah jadwal belum aktif
        const isTKRA = ['112', '122'].includes(selectedTipeSekolah) || ['112', '122'].includes(selectedManualTipeSekolah);
        const isSDMI = ['211', '212', '221', '222'].includes(selectedTipeSekolah) || ['211', '212', '221', '222'].includes(selectedManualTipeSekolah);
        console.log('Cek status jadwal mutasi:', { isTKRA, isSDMI });

        const mutasiTKExpired = isMutasiTKJadwalExpired();
        const mutasiSDExpired = isMutasiSDJadwalExpired();
        console.log('Status jadwal mutasi:', { mutasiTKExpired, mutasiSDExpired });

        if (mutasiTKExpired && isTKRA) {
          // Tampilkan dialog pesan jadwal berakhir
          setExpiredJalurMessage('Pendaftaran Jalur Mutasi untuk Sekolah TK/RA sedang tidak aktif, silahkan pilih Jalur Pendaftaran yang lain');
          setShowJadwalExpiredDialog(true);

          // Reset jalur pendaftaran ke kosong
          setFormData(prevData => ({
            ...prevData,
            jalur_pendaftaran: ''
          }));
        }
        else if (mutasiSDExpired && isSDMI) {
          // Tampilkan dialog pesan jadwal berakhir
          setExpiredJalurMessage('Pendaftaran Jalur Mutasi untuk Sekolah SD/MI sedang tidak aktif, silahkan pilih Jalur Pendaftaran yang lain');
          setShowJadwalExpiredDialog(true);

          // Reset jalur pendaftaran ke kosong
          setFormData(prevData => ({
            ...prevData,
            jalur_pendaftaran: ''
          }));
        }
      });
    }

    // Jika jalur afirmasi dipilih, cek jadwal setelah update state
    else if (value === 'afirmasi') {
      console.log('Jalur afirmasi dipilih');

      // Jika tipe sekolah adalah Pra Sekolah (111), ubah ke tipe sekolah lain
      const isPraSekolah = selectedTipeSekolah === '111' || selectedManualTipeSekolah === '111';
      if (isPraSekolah) {
        console.log('Tipe sekolah Pra Sekolah tidak bisa memilih jalur afirmasi');
        // Reset pilihan jalur
        setFormData(prevData => ({
          ...prevData,
          jalur_pendaftaran: ''
        }));

        // Tampilkan pesan peringatan
        setExpiredJalurMessage('Tipe sekolah Pra Sekolah hanya bisa memilih jalur Reguler. Silahkan pilih tipe sekolah lain untuk jalur Afirmasi.');
        setShowJadwalExpiredDialog(true);
        return;
      }

      // Update state formData untuk jalur afirmasi (tambahan untuk memastikan update)
      setFormData(prevData => ({
        ...prevData,
        jalur_pendaftaran: 'afirmasi'
      }));

      // Paksa pengecekan jadwal terbaru
      checkJadwalStatus().then(() => {
        // Setelah mendapatkan data jadwal terbaru, cek apakah jadwal belum aktif
        const isTKRA = ['112', '122'].includes(selectedTipeSekolah) || ['112', '122'].includes(selectedManualTipeSekolah);
        const isSDMI = ['211', '212', '221', '222'].includes(selectedTipeSekolah) || ['211', '212', '221', '222'].includes(selectedManualTipeSekolah);
        console.log('Cek status jadwal afirmasi:', { isTKRA, isSDMI });

        const afirmasiTKExpired = isAfirmasiTKJadwalExpired();
        const afirmasiSDExpired = isAfirmasiSDJadwalExpired();
        console.log('Status jadwal afirmasi:', { afirmasiTKExpired, afirmasiSDExpired });

        if (afirmasiTKExpired && isTKRA) {
          // Tampilkan dialog pesan jadwal berakhir
          setExpiredJalurMessage('Pendaftaran Jalur Afirmasi untuk Sekolah TK/RA sedang tidak aktif, silahkan pilih Jalur Pendaftaran yang lain');
          setShowJadwalExpiredDialog(true);

          // Reset jalur pendaftaran ke kosong
          setFormData(prevData => ({
            ...prevData,
            jalur_pendaftaran: ''
          }));
        }
        else if (afirmasiSDExpired && isSDMI) {
          // Tampilkan dialog pesan jadwal berakhir
          setExpiredJalurMessage('Pendaftaran Jalur Afirmasi untuk Sekolah SD/MI sedang tidak aktif, silahkan pilih Jalur Pendaftaran yang lain');
          setShowJadwalExpiredDialog(true);

          // Reset jalur pendaftaran ke kosong
          setFormData(prevData => ({
            ...prevData,
            jalur_pendaftaran: ''
          }));
        }
      });
    }

    // Jika jalur reguler dipilih, cek jadwal setelah update state
    else if (value === 'reguler') {
      console.log('Jalur reguler dipilih via handleJalurPendaftaranChange');
      // Update state formData untuk jalur reguler (tambahan untuk memastikan update)
      setFormData(prevData => ({
        ...prevData,
        jalur_pendaftaran: 'reguler'
      }));

      // Paksa pengecekan jadwal terbaru
      checkJadwalStatus().then(() => {
        // Setelah mendapatkan data jadwal terbaru, cek apakah jadwal belum aktif
        const regulerExpired = isRegulerJadwalExpired();
        console.log('Status jadwal reguler:', { regulerExpired });

        if (regulerExpired) {
          // Tampilkan dialog pesan jadwal berakhir
          setExpiredJalurMessage('Pendaftaran Jalur Reguler sedang tidak aktif, silahkan pilih Jalur Pendaftaran yang lain');
          setShowJadwalExpiredDialog(true);

          // Reset jalur pendaftaran ke kosong
          setFormData(prevData => ({
            ...prevData,
            jalur_pendaftaran: ''
          }));
        }
      });
    }

    // Jika jalur reguler dipilih dan tipe sekolah adalah Pra Sekolah (111), jangan reset
    // Ini untuk mempertahankan jalur reguler khusus untuk Pra Sekolah
    const isPraSekolah = selectedTipeSekolah === '111' || selectedManualTipeSekolah === '111';

    // Hanya reset jika jalur reguler dipilih DAN bukan tipe sekolah Pra Sekolah
    if (selectedTipeSekolah && isRegular && !isPraSekolah) {
      console.log('Jalur reguler dipilih, tapi bukan untuk Pra Sekolah');
      // JANGAN reset tipe sekolah yang sudah dipilih
      // setIsCheckboxChecked(false);
      // setSelectedTipeSekolah('');
      // setSearchSekolah('');
      // setFormData(prevData => ({
      //   ...prevData,
      //   id_sekolah_asal: null,
      //   sekolah_asal: '',
      //   id_tipe_sekolah_asal: null
      // }));
      // const events = { target: { value: selectedTipeSekolah } };
      // handleTipeSekolahChange(events);
    }
    // Jika tipe sekolah asal sudah dipilih, perbarui pilihan sekolah berdasarkan jalur pendaftaran baru
    else if (selectedTipeSekolah && value !== 'domisili' && value !== 'prestasi') {
      // Trigger handleTipeSekolahChange dengan tipe sekolah yang sudah dipilih

      const event = { target: { value: selectedTipeSekolah } };
      handleTipeSekolahChange(event);
    }
  };

  /**
   * Fungsi untuk mengecek kuota sekolah
   * @param {number} idSekolah - ID sekolah yang akan dicek
   * @param {number} idJalur - ID jalur pendaftaran
   */
  const cekKuotaSekolah = async (idSekolah, idJalur) => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/pendaftaran/cek-kuota/${idJalur}/${idSekolah}`);
      if (response.data.status) {
        setKuotaSekolah(prev => ({
          ...prev,
          [idSekolah]: response.data.data
        }));
      }
    } catch (error) {
      console.error('Error saat cek kuota:', error);
    }
  };

  /**
   * Effect untuk mengecek kuota setiap sekolah saat daftar sekolah berubah
   */
  useEffect(() => {
    const checkAllSchoolsQuota = async () => {
      // Reset kuota state
      setKuotaSekolah({});

      // Cek kuota untuk setiap sekolah
      for (const school of nearbySchools) {
        await cekKuotaSekolah(school.id, 1); // 1 adalah ID untuk jalur zonasi
      }
    };

    if (nearbySchools.length > 0) {
      checkAllSchoolsQuota();
    }
  }, [nearbySchools]);

  /**
   * Fungsi untuk menghitung jarak antara dua koordinat menggunakan formula Haversine
   * @param {number} lat1 - Latitude titik pertama
   * @param {number} lon1 - Longitude titik pertama
   * @param {number} lat2 - Latitude titik kedua
   * @param {number} lon2 - Longitude titik kedua
   * @returns {number} Jarak dalam kilometer
   */
  const calculateDistance = useCallback((lat1, lon1, lat2, lon2) => {
    const R = 6371; // Radius bumi dalam kilometer
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    return Number(distance.toFixed(2));
  }, []);

  /**
   * Effect untuk mengambil dan mengurutkan sekolah terdekat
   * - Dipanggil saat koordinat berubah dari formData atau coordinatesMap
   * - Mengambil data sekolah dari API
   * - Menghitung jarak ke setiap sekolah
   * - Mengurutkan berdasarkan jarak terdekat
   */
  useEffect(() => {
    const fetchNearbySchools = async () => {
      try {
        // Ambil koordinat dari formData atau coordinatesMap
        const latitude = formData.latitude ? parseFloat(formData.latitude) : coordinatesMap ? coordinatesMap.lat : null;
        const longitude = formData.longitude ? parseFloat(formData.longitude) : coordinatesMap ? coordinatesMap.lng : null;

        if (latitude && longitude) {
          const response = await fetch(`${import.meta.env.VITE_API_URL}/sekolah`);
          if (!response.ok) throw new Error('Gagal mengambil data sekolah');

          const schools = await response.json();

          // Hitung jarak untuk setiap sekolah
          const schoolsWithDistance = schools.data
            .map(school => ({
              id: school.id_sekolah,
              name: school.nama,
              distance: calculateDistance(
                latitude,
                longitude,
                parseFloat(school.latitude),
                parseFloat(school.longitude)
              )
            }))
            .sort((a, b) => a.distance - b.distance) // Urutkan berdasarkan jarak
            .slice(0, 15); // Ambil 10 sekolah terdekat

          setNearbySchools(schoolsWithDistance);
        } else {
          setNearbySchools([]);
        }
      } catch (error) {
        console.error('Error fetching nearby schools:', error);
        toast.error(
          <div>
            <p>❌ Perhatian!</p>
            <p>Gagal mengambil data sekolah terdekat</p>
          </div>,
          {
            autoClose: false,
            closeOnClick: true
          }
        );
      }
    };

    fetchNearbySchools();
  }, [formData.latitude, formData.longitude, coordinatesMap, calculateDistance]);

  // Fungsi untuk mengambil data sekolah asal berdasarkan tipe
  useEffect(() => {
    const fetchSekolahAsal = async () => {
      try {
        if (selectedTipeSekolah) {
          if (selectedTipeSekolah === '111') {
            console.log('Tipe sekolah 111 (Pra Sekolah) dipilih, tidak perlu mengambil data dari API');
            return;
          }

          const response = await axios.get(`${import.meta.env.VITE_API_URL}/sekolah/tipe/${selectedTipeSekolah}`);

          if (response.data && response.data.length > 0) {
            // Ubah format data untuk dropdown
            const options = response.data.map(item => ({
              value: item.id_sekolah.toString(),
              label: item.nama
            }));
            setSekolahOptions(options);
          } else {
            setSekolahOptions([]);
          }
        } else {
          setSekolahOptions([]);
        }
      } catch (error) {
        console.error('Error mengambil data sekolah:', error);
        setSekolahOptions([]);
      }
    };

    fetchSekolahAsal();
  }, [selectedTipeSekolah]);

  /**
   * Fungsi untuk mengecek status jadwal
   * @param {number} idJadwal - ID jadwal yang akan dicek
   */
  // const checkJadwalStatus = async () => {
  //   try {
  //     // Cek jadwal untuk jalur domisili jenjang SD (ID 1)
  //     const responseDomisili = await axios.get(`${import.meta.env.VITE_API_URL}/jadwal-pendaftaran`);
  //     if (responseDomisili.data && responseDomisili.data.data) {
  //       // Cari jadwal dengan ID 1 (Pendaftaran SPMB Jalur Domisili Jenjang SD)
  //       const jadwalDomisiliSDData = responseDomisili.data.data.find(item => item.id_jadwal_pendaftaran === 1);

  //       if (jadwalDomisiliSDData) {
  //         // Simpan data jadwal ke state
  //         setJadwalDomisiliSD({ 
  //           tanggal_mulai: jadwalDomisiliSDData.tanggal_mulai, 
  //           tanggal_selesai: jadwalDomisiliSDData.tanggal_selesai,
  //           id_jadwal_pendaftaran: jadwalDomisiliSDData.id_jadwal_pendaftaran,
  //           status: jadwalDomisiliSDData.status,
  //           event: jadwalDomisiliSDData.event
  //         });
  //         console.log('Jadwal pendaftaran ID 1 ditemukan:', jadwalDomisiliSDData);

  //         // Periksa apakah jadwal sudah berakhir
  //         const currentTime = moment();
  //         const endTime = moment(jadwalDomisiliSDData.tanggal_selesai);

  //         console.log('Cek jadwal domisili saat inisialisasi:', {
  //           currentTime: currentTime.format('YYYY-MM-DD HH:mm:ss'),
  //           endTime: endTime.format('YYYY-MM-DD HH:mm:ss'),
  //           isAfter: currentTime.isAfter(endTime)
  //         });

  //         // Jika jadwal sudah berakhir dan jalur pendaftaran saat ini adalah domisili,
  //         // otomatis ubah ke jalur lain
  //         if (currentTime.isAfter(endTime) && formData.jalur_pendaftaran === 'domisili') {
  //           console.log('Jadwal domisili sudah berakhir, mengubah jalur pendaftaran...');
  //           setFormData(prev => ({
  //             ...prev,
  //             jalur_pendaftaran: 'prestasi' // Ubah ke jalur prestasi
  //           }));
  //         }
  //       } else {
  //         console.error('Jadwal dengan ID 1 tidak ditemukan');
  //       }

  //       // Cek jadwal untuk TK/RA
  //       const responseTK = await axios.get(`${import.meta.env.VITE_API_URL}/jadwal-pendaftaran/jadwal-sistem/1`);
  //       const { tanggal_mulai, tanggal_selesai } = responseTK.data.data.jadwal;

  //       // Cek jadwal untuk SD/MI
  //       const responseSD = await axios.get(`${import.meta.env.VITE_API_URL}/jadwal-pendaftaran/jadwal-sistem/9`);
  //       const { tanggal_mulai: mulaiSD, tanggal_selesai: selesaiSD } = responseSD.data.data.jadwal;
  //       setJadwalSDData({ tanggal_mulai: mulaiSD, tanggal_selesai: selesaiSD });
  //     } catch (error) {
  //       console.error('Error checking jadwal status:', error);
  //     }
  //   };

  // Fungsi untuk mengecek apakah waktu sekarang dalam rentang jadwal TK/RA
  const isDateInRange = useMemo(() => {
    if (!jadwalDomisiliSD.tanggal_mulai || !jadwalDomisiliSD.tanggal_selesai) return false;

    const currentTime = moment();
    const startTime = moment(jadwalDomisiliSD.tanggal_mulai);
    const endTime = moment(jadwalDomisiliSD.tanggal_selesai);

    return currentTime.isBetween(startTime, endTime, null, '[]');
  }, [jadwalDomisiliSD]);

  // Fungsi untuk mengecek apakah waktu sekarang dalam rentang jadwal SD/MI
  const isDateInRangeSD = useMemo(() => {
    if (!jadwalSDData.tanggal_mulai || !jadwalSDData.tanggal_selesai) return false;

    const currentTime = moment();
    const startTime = moment(jadwalSDData.tanggal_mulai);
    const endTime = moment(jadwalSDData.tanggal_selesai);

    return currentTime.isBetween(startTime, endTime, null, '[]');
  }, [jadwalSDData]);

  // Fungsi untuk mengecek apakah sekolah adalah TK/RA (112/122)
  const isTKRA = useCallback((value) => {
    return value === '112' || value === '122';
  }, []);

  // Fungsi untuk mengecek apakah sekolah adalah SD/MI (211, 212, 221, 222)
  const isSDMI = useCallback((value) => {
    return ['211', '212', '221', '222'].includes(value);
  }, []);

  // Fungsi untuk menentukan apakah opsi harus dinonaktifkan
  const shouldDisableOption = useCallback((optionValue) => {
    // Nonaktifkan opsi TK/RA jika di luar rentang waktu jadwal TK/RA
    if (isTKRA(optionValue)) {
      return !isDateInRange;
    }
    // Nonaktifkan opsi SD/MI jika di luar rentang waktu jadwal SD/MI
    if (isSDMI(optionValue)) {
      return !isDateInRangeSD;
    }
    return false;
  }, [isDateInRange, isDateInRangeSD, isTKRA, isSDMI]);

  // Filter dan modifikasi opsi tipe sekolah berdasarkan jadwal
  const filteredTipeSekolahOptions = useMemo(() => {
    return tipeSekolahOptions.map(option => ({
      ...option,
      disabled: shouldDisableOption(option.value)
    }));
  }, [tipeSekolahOptions, shouldDisableOption]);

  // Panggil fungsi checkJadwalStatus saat komponen dimount
  useEffect(() => {
    checkJadwalStatus();
  }, []);

  // Cek apakah semua opsi tipe sekolah dinonaktifkan
  const isAllOptionsDisabled = useMemo(() => {
    // Filter hanya opsi yang merupakan TK/RA atau SD/MI
    const relevantOptions = tipeSekolahOptions.filter(option =>
      isTKRA(option.value) || isSDMI(option.value)
    );
    // Cek apakah semua opsi yang relevan dinonaktifkan
    return relevantOptions.length > 0 && relevantOptions.every(option =>
      shouldDisableOption(option.value)
    );
  }, [tipeSekolahOptions, isTKRA, isSDMI, shouldDisableOption]);

  // Fungsi untuk memfilter opsi sekolah berdasarkan pencarian
  const filteredSekolahOptions = useMemo(() => {
    if (!selectedTipeSekolah || !sekolahOptions) return [];
    if (!searchSekolah) return sekolahOptions;

    return sekolahOptions.filter(option =>
      option.label.toLowerCase().includes(searchSekolah.toLowerCase())
    );
  }, [searchSekolah, selectedTipeSekolah, sekolahOptions]);

  // Handler untuk memilih sekolah
  const handleSekolahSelect = (sekolahId, sekolahNama) => {
    // Cek apakah tipe sekolah adalah Pra Sekolah (111)
    if (selectedTipeSekolah === '111') {
      // Jika Pra Sekolah, simpan nama sekolah di sekolah_asal
      setFormData(prev => ({
        ...prev,
        id_tipe_sekolah_asal: selectedTipeSekolah ? parseInt(selectedTipeSekolah) : null,
        id_sekolah_asal: null, // Kosongkan id_sekolah_asal
        sekolah_asal: sekolahNama // Simpan nama sekolah di sekolah_asal
      }));
    } else {
      // Jika bukan Pra Sekolah, simpan id sekolah di id_sekolah_asal
      setFormData(prev => ({
        ...prev,
        id_tipe_sekolah_asal: selectedTipeSekolah ? parseInt(selectedTipeSekolah) : null,
        id_sekolah_asal: sekolahId, // Simpan ID sekolah di id_sekolah_asal
        sekolah_asal: '' // Kosongkan sekolah_asal
      }));
    }
    setSearchSekolah(sekolahNama);
    setShowSekolahDropdown(false);
  };

  // Handler untuk menutup dropdown saat klik di luar
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.sekolah-dropdown-container')) {
        setShowSekolahDropdown(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, []);

  // Simpan konten yang akan ditampilkan jika semua opsi dinonaktifkan
  const disabledContent = (
    <>
      {/* Banner Section */}
      <div className="relative h-[300px] md:h-[400px] overflow-hidden">
        <img
          src={asset.banner1}
          alt="Banner Pendaftaran"
          className="w-full h-full object-cover brightness-50 transform scale-105 hover:scale-110 transition-transform duration-700"
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-40">
          <h1 className="text-4xl md:text-6xl font-bold text-white text-center mb-4 animate-fade-in">
            PENDAFTARAN
          </h1>
          <div className="w-24 h-1 bg-blue-500 rounded-full animate-width"></div>
        </div>
      </div>

      {/* Pesan Pendaftaran Ditutup */}
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-100 rounded-lg p-8 text-center">
          <h2 className="text-2xl font-bold text-red-800 mb-4">
            PENDAFTARAN SUDAH DITUTUP
          </h2>
          <p className="text-red-600">
            Pendaftaran online Program Penerimaan Siswa Baru Kabupaten Blitar sudah ditutup.
          </p>
        </div>
      </div>
    </>
  );

  const handleWargaBlitarChange = (e) => {
    setIsWargaBlitar(e.target.checked);
    // Reset data verifikasi jika checkbox diubah
    setIsDataVerified(false);
    setFormData(prev => ({
      ...prev,
      // Reset data wilayah jika checkbox diubah
      id_provinsi: '',
      provinsi: '',
      id_kabupaten_kota: '',
      kabupaten_kota: '',
      id_kecamatan: '',
      kecamatan: '',
      id_kelurahan: '',
      kelurahan_desa: ''
    }));
  };

  /**
   * Effect untuk mengambil data provinsi dari API
   * - Mengambil data provinsi saat komponen dimount
   * - Mengubah format data untuk select options
   */
  useEffect(() => {
    const fetchProvinsi = async () => {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/provinsi`
        );

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log('Data provinsi dari API:', data);

        // Transform data untuk select options
        const options = Array.isArray(data) ? data.map(item => ({
          value: item.id_provinsi.toString(),
          label: item.nama_provinsi
        })) : [];

        setProvinsiOptions(options);
      } catch (error) {
        console.error('Error mengambil data provinsi:', error);
        toast.error('Gagal mengambil data provinsi');
      }
    };

    fetchProvinsi();
  }, []);

  /**
   * Effect untuk mengambil data kabupaten/kota berdasarkan provinsi yang dipilih
   * - Mengambil data kabupaten/kota ketika provinsi dipilih
   * - Reset data kabupaten/kota jika provinsi kosong
   */
  useEffect(() => {
    const fetchKabupatenKota = async () => {
      try {
        if (!formData.id_provinsi) {
          setKabupatenKotaOptions([]);
          return;
        }

        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/kabupaten-kota/provinsi/${formData.id_provinsi}`
        );

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log('Data kabupaten/kota dari API:', data);

        // Transform data untuk select options
        const options = Array.isArray(data) ? data.map(item => ({
          value: item.id_kabupaten_kota.toString(),
          label: item.nama_kabupaten_kota
        })) : [];

        setKabupatenKotaOptions(options);
      } catch (error) {
        console.error('Error mengambil data kabupaten/kota:', error);
        setKabupatenKotaOptions([]);
      }
    };

    fetchKabupatenKota();
  }, [formData.id_provinsi]);

  /**
   * Effect untuk mengambil data kecamatan berdasarkan kabupaten/kota yang dipilih
   * - Mengambil data kecamatan ketika kabupaten/kota dipilih
   * - Reset data kecamatan jika kabupaten/kota kosong
   */
  useEffect(() => {
    const fetchKecamatan = async () => {
      try {
        if (!formData.id_kabupaten_kota) {
          setKecamatanOptions([]);
          return;
        }

        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/kecamatan/kabupaten-kota/${formData.id_kabupaten_kota}`
        );

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log('Data kecamatan dari API:', data);

        // Transform data untuk select options
        const options = Array.isArray(data) ? data.map(item => ({
          value: item.id_kecamatan.toString(),
          label: item.nama_kecamatan
        })) : [];

        setKecamatanOptions(options);
      } catch (error) {
        console.error('Error mengambil data kecamatan:', error);
        setKecamatanOptions([]);
      }
    };

    fetchKecamatan();
  }, [formData.id_kabupaten_kota]);

  /**
   * Effect untuk mengambil data kelurahan berdasarkan kecamatan yang dipilih
   * - Mengambil data kelurahan ketika kecamatan dipilih
   * - Reset data kelurahan jika kecamatan kosong
   */
  useEffect(() => {
    const fetchKelurahan = async () => {
      try {
        if (!formData.id_kecamatan) {
          setKelurahanOptions([]);
          return;
        }

        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/kelurahan/kecamatan/${formData.id_kecamatan}`
        );

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log('Data kelurahan dari API:', data);

        // Transform data untuk select options
        const options = Array.isArray(data) ? data.map(item => ({
          value: item.id_kelurahan.toString(),
          label: item.nama_kelurahan
        })) : [];

        setKelurahanOptions(options);
      } catch (error) {
        console.error('Error mengambil data kelurahan:', error);
        setKelurahanOptions([]);
      }
    };

    fetchKelurahan();
  }, [formData.id_kecamatan]);

  // Handler untuk perubahan provinsi
  const handleProvinsiChange = (e) => {
    const { value } = e.target;
    const selectedProvinsi = provinsiOptions.find(p => p.value === value);

    // Update formData dengan nilai baru
    const updatedFormData = {
      ...formData,
      id_provinsi: value,
      provinsi: selectedProvinsi?.label || '',
      id_kabupaten_kota: '',
      kabupaten_kota: '',
      id_kecamatan: '',
      kecamatan: '',
      id_kelurahan: '',
      kelurahan_desa: ''
    };

    setFormData(updatedFormData);

    // Cek apakah semua field alamat sudah terisi
    if (updatedFormData.alamat && updatedFormData.id_provinsi && updatedFormData.id_kabupaten_kota && updatedFormData.id_kecamatan && updatedFormData.id_kelurahan) {
      updateMapLocationFromAddress();
    }
  };

  // Handler untuk perubahan kabupaten/kota
  const handleKabupatenChange = (e) => {
    const { value } = e.target;
    const selectedKabupaten = kabupatenKotaOptions.find(k => k.value === value);

    // Update formData dengan nilai baru
    const updatedFormData = {
      ...formData,
      id_kabupaten_kota: value,
      kabupaten_kota: selectedKabupaten?.label || '',
      id_kecamatan: '',
      kecamatan: '',
      id_kelurahan: '',
      kelurahan_desa: ''
    };

    setFormData(updatedFormData);

    // Cek apakah semua field alamat sudah terisi
    if (updatedFormData.alamat && updatedFormData.id_provinsi && updatedFormData.id_kabupaten_kota && updatedFormData.id_kecamatan && updatedFormData.id_kelurahan) {
      updateMapLocationFromAddress();
    }
  };

  // Handler untuk perubahan kecamatan
  const handleKecamatanChange = (e) => {
    const { value } = e.target;
    const selectedKecamatan = kecamatanOptions.find(k => k.value === value);

    // Update formData dengan nilai baru
    const updatedFormData = {
      ...formData,
      id_kecamatan: value,
      kecamatan: selectedKecamatan?.label || '',
      id_kelurahan: '',
      kelurahan_desa: ''
    };

    setFormData(updatedFormData);

    // Cek apakah semua field alamat sudah terisi
    if (updatedFormData.alamat && updatedFormData.id_provinsi && updatedFormData.id_kabupaten_kota && updatedFormData.id_kecamatan && updatedFormData.id_kelurahan) {
      updateMapLocationFromAddress();
    }
  };

  // Handler untuk perubahan kelurahan/desa
  const handleKelurahanChange = (e) => {
    const { value } = e.target;
    const selectedKelurahan = kelurahanOptions.find(k => k.value === value);

    // Update formData dengan nilai baru
    const updatedFormData = {
      ...formData,
      id_kelurahan: value,
      kelurahan_desa: selectedKelurahan?.label || ''
    };

    setFormData(updatedFormData);

    // Panggil fungsi untuk update lokasi pada peta setelah kelurahan dipilih
    if (updatedFormData.alamat && updatedFormData.id_provinsi && updatedFormData.id_kabupaten_kota && updatedFormData.id_kecamatan && updatedFormData.id_kelurahan) {
      updateMapLocationFromAddress();
    }
  };

  const handleGpsLokasiChange = (e) => {
    setGpsLokasi(e.target.value);
  };

  // Fungsi untuk mencari koordinat berdasarkan alamat lengkap dari data wilayah
  const updateMapLocationFromAddress = async () => {
    try {
      // Buat alamat lengkap dari alamat jalan dan data wilayah yang dipilih
      const fullAddress = [
        formData.alamat, // Menambahkan alamat jalan yang diinput pengguna
        formData.kelurahan_desa,
        formData.kecamatan,
        formData.kabupaten_kota,
        formData.provinsi
      ].filter(Boolean).join(', ');

      // Buat alamat lengkap dari titik longitude latitude
      const longlit = [
        formData.longitude,
        formData.latitude
      ].filter(Boolean).join(', ');

      console.log("longlit", longlit);

      if (!fullAddress) {
        return;
      }

      // Tampilkan loading state
      setIsLocatingMap(true);
      if (longlit) {
        const response = await fetch(
          `https://maps.googleapis.com/maps/api/geocode/json?latlng=${longlit}&key=${import.meta.env.VITE_GOOGLE_MAPS_API_KEY}`
        );
        const data = await response.json();

        if (data.status === 'OK' && data.results.length > 0) {
          const { lat, lng } = data.results[0].geometry.location;

          // Update koordinat untuk marker
          setCoordinatesMap({ lat, lng });

          // Update center map ke lokasi yang ditemukan
          setCenter({ lat, lng });

          // Update formData dengan koordinat baru
          setFormData(prev => ({
            ...prev,
            latitude: lat.toString(),
            longitude: lng.toString()
          }));

          // Update alamat lengkap
          setAddressMap(data.results[0].formatted_address);

          // toast.success('Lokasi ditemukan!');
        } else {
          toast.warning(
            <div>
              <p>⚠️ Perhatian!</p>
              <p>Lokasi tidak ditemukan, silakan pilih lokasi secara manual pada peta</p>
            </div>,
            {
              autoClose: 5000,
              closeOnClick: true
            }
          );
        }
      } else {
        // Gunakan Geocoding API untuk mendapatkan koordinat
        const response = await fetch(
          `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(fullAddress)}&key=${import.meta.env.VITE_GOOGLE_MAPS_API_KEY}`
        );
        const data = await response.json();

        if (data.status === 'OK' && data.results.length > 0) {
          const { lat, lng } = data.results[0].geometry.location;

          // Update koordinat untuk marker
          setCoordinatesMap({ lat, lng });

          // Update center map ke lokasi yang ditemukan
          setCenter({ lat, lng });

          // Update formData dengan koordinat baru
          setFormData(prev => ({
            ...prev,
            latitude: lat.toString(),
            longitude: lng.toString()
          }));

          // Update alamat lengkap
          setAddressMap(data.results[0].formatted_address);

          // toast.success('Lokasi ditemukan!');
        } else {
          toast.warning(
            <div>
              <p>⚠️ Perhatian!</p>
              <p>Lokasi tidak ditemukan, silakan pilih lokasi secara manual pada peta</p>
            </div>,
            {
              autoClose: 5000,
              closeOnClick: true
            }
          );
        }
      }



    } catch (error) {
      console.error('Error mencari lokasi berdasarkan alamat:', error);
      toast.error(
        <div>
          <p>❌ Perhatian!</p>
          <p>Terjadi kesalahan saat mencari lokasi</p>
        </div>,
        {
          autoClose: 5000,
          closeOnClick: true
        }
      );
    } finally {
      setIsLocatingMap(false);
    }
  };

  // Referensi untuk timeout alamat
  const alamatTimeoutRef = useRef(null);

  // Handler untuk perubahan alamat
  const handleAlamatChange = (e) => {
    const { value } = e.target;
    setFormData(prev => ({
      ...prev,
      alamat: value
    }));

    // Batalkan timeout sebelumnya jika ada
    if (alamatTimeoutRef.current) {
      clearTimeout(alamatTimeoutRef.current);
    }

    // Buat timeout baru untuk menunda pencarian lokasi sampai pengguna selesai mengetik
    alamatTimeoutRef.current = setTimeout(() => {
      // Cek apakah minimal alamat dan kelurahan/desa sudah terisi
      if (value && (formData.id_kelurahan || formData.kelurahan_desa)) {
        updateMapLocationFromAddress();
      }
    }, 1000); // Delay 1 detik
  };

  // Tambahkan effect untuk update lokasi saat data wilayah berubah
  useEffect(() => {
    // Cek apakah semua data wilayah sudah diisi
    if (formData.id_provinsi && formData.id_kabupaten_kota && formData.id_kecamatan && formData.id_kelurahan) {
      // Jika semua data wilayah sudah diisi, update lokasi pada peta
      updateMapLocationFromAddress();
    }
  }, [formData.id_provinsi, formData.id_kabupaten_kota, formData.id_kecamatan, formData.id_kelurahan]);

  const handleSekolahChange = (value) => {
    setFormData(prevData => {
      const currentPilihan = [...(prevData.pilihan_sekolah || [])];
      const index = currentPilihan.indexOf(value);

      if (index === -1) {
        // Jika sekolah belum dipilih dan belum mencapai 3 pilihan
        if (currentPilihan.length < 3) {
          currentPilihan.push(value);
        }
      } else {
        // Jika sekolah sudah dipilih, hapus dari pilihan
        currentPilihan.splice(index, 1);
      }

      return {
        ...prevData,
        pilihan_sekolah: currentPilihan
      };
    });
  };

  // Modifikasi opsi tipe sekolah untuk jalur reguler
  // Modifikasi opsi tipe sekolah untuk menampilkan semua tipe sekolah
  const modifiedTipeSekolahOptions = useMemo(() => {
    // Pastikan semua opsi tipe sekolah tersedia
    const allOptions = [...tipeSekolahOptions];

    // Cek apakah opsi Pra Sekolah sudah ada
    const praSekolahExists = allOptions.some(option => option.value === '111');

    // Jika belum ada, tambahkan opsi Pra Sekolah
    if (!praSekolahExists) {
      allOptions.unshift({ value: '111', label: 'Pra Sekolah' });
    }

    // Pastikan semua tipe sekolah ditampilkan (TK, RA, SDN, SDS, MIN, MIS)
    return allOptions;
  }, [tipeSekolahOptions]);

  // Fungsi untuk mengecek apakah jadwal domisili sudah berakhir
  const isDomisiliSDJadwalExpired = () => {
    if (!jadwalDomisiliSD.tanggal_mulai || !jadwalDomisiliSD.tanggal_selesai) return false;

    const currentTime = moment();
    const endTime = moment(jadwalDomisiliSD.tanggal_selesai);

    // Jadwal berakhir jika waktu sekarang sudah melewati tanggal_selesai
    // atau status jadwal tidak aktif (status !== 1)
    return currentTime.isAfter(endTime) || jadwalDomisiliSD.status !== 1;
  };

  // Fungsi untuk mengecek apakah jadwal domisili SMP sudah berakhir
  const isDomisiliSMPJadwalExpired = () => {
    if (!jadwalDomisiliSMP.tanggal_mulai || !jadwalDomisiliSMP.tanggal_selesai) return false;

    const currentTime = moment();
    const endTime = moment(jadwalDomisiliSMP.tanggal_selesai);

    // Jadwal berakhir jika waktu sekarang sudah melewati tanggal_selesai
    // atau status jadwal tidak aktif (status !== 1)
    return currentTime.isAfter(endTime) || jadwalDomisiliSMP.status !== 1;
  };

  // Fungsi untuk mengecek apakah jadwal prestasi SMP sudah berakhir
  const isPrestasiSMPJadwalExpired = () => {
    if (!jadwalPrestasiSMP.tanggal_mulai || !jadwalPrestasiSMP.tanggal_selesai) return false;

    const currentTime = moment();
    const endTime = moment(jadwalPrestasiSMP.tanggal_selesai);

    // Log dihapus untuk mengurangi beban

    // Jadwal berakhir jika waktu sekarang sudah melewati tanggal_selesai
    // atau status jadwal tidak aktif (status !== 1)
    return currentTime.isAfter(endTime) || jadwalPrestasiSMP.status !== 1;
  };

  // Fungsi untuk mengecek apakah jalur domisili sudah berakhir berdasarkan tipe sekolah
  const isDomisiliJadwalExpired = () => {
    // Jika tipe sekolah adalah TK/RA (112, 122), gunakan jadwal domisili SD (ID 1)
    if (selectedTipeSekolah === '112' || selectedTipeSekolah === '122' || selectedManualTipeSekolah === '112' || selectedManualTipeSekolah === '122') {
      return isDomisiliSDJadwalExpired();
    }
    // Jika tipe sekolah adalah SD/MI (111, 121), gunakan jadwal domisili SMP (ID 9)
    else if (['211', '212', '221', '222'].includes(selectedTipeSekolah) || ['211', '212', '221', '222'].includes(selectedManualTipeSekolah)) {
      return isDomisiliSMPJadwalExpired();
    }
    // Jika tipe sekolah adalah SMP (211, 212, 221, 222), gunakan jadwal prestasi SMP (ID 15)
    else if (['311', '312'].includes(selectedTipeSekolah) || ['311', '312'].includes(selectedManualTipeSekolah)) {
      return isPrestasiSMPJadwalExpired();
    }

    // Default: tidak expired jika belum memilih tipe sekolah
    return false;
  };

  // Fungsi untuk menutup dialog pesan jadwal berakhir
  const handleCloseJadwalExpiredDialog = () => {
    // Hanya tutup dialog, tidak otomatis memilih jalur pendaftaran lain
    setShowJadwalExpiredDialog(false);

    // Pastikan tidak ada jalur pendaftaran yang dipilih
    setFormData(prevData => ({
      ...prevData,
      jalur_pendaftaran: ''
    }));
  };

  // Render jalur pendaftaran berdasarkan status jadwal
  const renderJalurPendaftaran = () => {
    // Jika tipe sekolah belum dipilih, jangan tampilkan opsi jalur pendaftaran
    if (!selectedTipeSekolah && !selectedManualTipeSekolah) {
      return null;
    }

    // Tentukan apakah jalur domisili, prestasi, reguler, atau mutasi expired berdasarkan tipe sekolah yang dipilih
    const isDomisiliExpired = isDomisiliJadwalExpired();
    const isPrestasiExpired = isPrestasiSMPJadwalExpired();

    // Cek apakah tipe sekolah adalah SD/MI
    const isSDMI = ['211', '212', '221', '222'].includes(selectedTipeSekolah) ||
      ['211', '212', '221', '222'].includes(selectedManualTipeSekolah);

    // Cek apakah tipe sekolah adalah TK/RA
    const isTKRA = ['112', '122'].includes(selectedTipeSekolah) ||
      ['112', '122'].includes(selectedManualTipeSekolah);

    // Cek status jadwal untuk setiap jalur
    const isDomisiliExpiredStatus = isDomisiliExpired;
    const isPrestasiExpiredStatus = (isSDMI || isTKRA) && isPrestasiExpired;

    // Cek apakah jadwal mutasi sudah berakhir
    const isMutasiTKExpired = isMutasiTKJadwalExpired();
    const isMutasiSDExpired = isMutasiSDJadwalExpired();
    // Perbaikan: Hanya cek status expired berdasarkan tipe sekolah yang sesuai
    let isMutasiExpiredStatus = false;
    if (isTKRA) {
      isMutasiExpiredStatus = isMutasiTKExpired;
    } else if (isSDMI) {
      isMutasiExpiredStatus = isMutasiSDExpired;
    }
    // console.log('Debug isMutasiExpiredStatus:', { isTKRA, isSDMI, isMutasiTKExpired, isMutasiSDExpired, isMutasiExpiredStatus });

    // Cek apakah jadwal afirmasi sudah berakhir
    const isAfirmasiTKExpired = isAfirmasiTKJadwalExpired();
    const isAfirmasiSDExpired = isAfirmasiSDJadwalExpired();
    // Perbaikan: Hanya cek status expired berdasarkan tipe sekolah yang sesuai
    let isAfirmasiExpiredStatus = false;
    if (isTKRA) {
      isAfirmasiExpiredStatus = isAfirmasiTKExpired;
    } else if (isSDMI) {
      isAfirmasiExpiredStatus = isAfirmasiSDExpired;
    }
    // console.log('Debug isAfirmasiExpiredStatus:', { isTKRA, isSDMI, isAfirmasiTKExpired, isAfirmasiSDExpired, isAfirmasiExpiredStatus });

    // Cek apakah jadwal reguler sudah berakhir
    const isRegulerExpired = isRegulerJadwalExpired();
    const isRegulerExpiredStatus = isRegulerExpired;

    // Log dihapus untuk mengurangi beban

    // Fungsi untuk menangani klik pada jalur yang sudah berakhir jadwalnya
    const handleExpiredPathClick = (jalur) => {
      // Reset terlebih dahulu untuk memastikan dialog akan muncul
      setShowJadwalExpiredDialog(false);

      let message = '';
      switch (jalur) {
        case 'domisili':
          message = 'Pendaftaran Jalur Domisili sedang tidak aktif, silahkan pilih Jalur Pendaftaran yang lain';
          break;
        case 'prestasi':
          message = 'Pendaftaran Jalur Prestasi sedang tidak aktif, silahkan pilih Jalur Pendaftaran yang lain';
          break;
        case 'mutasi':
          message = isTKRA
            ? 'Pendaftaran Jalur Mutasi untuk Sekolah TK/RA sedang tidak aktif, silahkan pilih Jalur Pendaftaran yang lain'
            : 'Pendaftaran Jalur Mutasi untuk Sekolah SD/MI sedang tidak aktif, silahkan pilih Jalur Pendaftaran yang lain';
          break;
        case 'afirmasi':
          message = isTKRA
            ? 'Pendaftaran Jalur Afirmasi untuk Sekolah TK/RA sedang tidak aktif, silahkan pilih Jalur Pendaftaran yang lain'
            : 'Pendaftaran Jalur Afirmasi untuk Sekolah SD/MI sedang tidak aktif, silahkan pilih Jalur Pendaftaran yang lain';
          break;
        case 'reguler':
          message = 'Pendaftaran Jalur Reguler sedang tidak aktif, silahkan pilih Jalur Pendaftaran yang lain';
          break;
        default:
          message = 'Pendaftaran Jalur ini sedang tidak aktif, silahkan pilih Jalur Pendaftaran yang lain';
      }

      // Pastikan radio button tidak tercentang dengan me-reset jalur pendaftaran
      setFormData(prevData => ({
        ...prevData,
        jalur_pendaftaran: ''
      }));

      setExpiredJalurMessage(message);
      setShowJadwalExpiredDialog(true);
    };

    // Cek apakah tipe sekolah adalah Pra Sekolah
    const isPraSekolah = selectedTipeSekolah === '111' || selectedManualTipeSekolah === '111';

    // Jika tipe sekolah adalah Pra Sekolah, hanya tampilkan jalur Reguler
    if (isPraSekolah) {
      return (
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Jalur Pendaftaran</label>
          <div className="flex flex-wrap gap-4">
            {/* Jalur Reguler */}
            <div className="flex items-center">
              <input
                type="radio"
                id="reguler"
                name="jalur_pendaftaran"
                value="reguler"
                checked={formData.jalur_pendaftaran === 'reguler'}
                onChange={isRegulerExpiredStatus ? () => handleExpiredPathClick('reguler') : handleJalurPendaftaranChange}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="reguler" className={`ml-2 text-sm ${isRegulerExpiredStatus ? 'text-gray-400' : 'text-gray-700'}`}>
                Reguler {isRegulerExpiredStatus && <span className="text-xs text-red-500">(Tidak Aktif)</span>}
              </label>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">Jalur Pendaftaran</label>
        <div className="flex flex-wrap gap-4">
          {/* Jalur Domisili - tetap tampilkan meskipun jadwal sudah berakhir */}
          {selectedTipeSekolah && (
            <div className="flex items-center">
              <input
                type="radio"
                id="domisili"
                name="jalur_pendaftaran"
                value="domisili"
                checked={formData.jalur_pendaftaran === 'domisili'}
                onChange={isDomisiliExpiredStatus ? () => handleExpiredPathClick('domisili') : handleJalurPendaftaranChange}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="domisili" className={`ml-2 text-sm ${isDomisiliExpiredStatus ? 'text-gray-400' : 'text-gray-700'}`}>
                Domisili {isDomisiliExpiredStatus && <span className="text-xs text-red-500">(Tidak Aktif)</span>}
              </label>
            </div>
          )}

          {/* Jalur Prestasi - hanya tampilkan untuk SD/MI */}
          {isSDMI && (
            <div className="flex items-center">
              <input
                type="radio"
                id="prestasi"
                name="jalur_pendaftaran"
                value="prestasi"
                checked={formData.jalur_pendaftaran === 'prestasi'}
                onChange={isPrestasiExpiredStatus ? () => handleExpiredPathClick('prestasi') : handleJalurPendaftaranChange}
                onClick={() => {
                  console.log('Prestasi diklik');
                  // Cek apakah tipe sekolah adalah Pra Sekolah
                  const isPraSekolah = selectedTipeSekolah === '111' || selectedManualTipeSekolah === '111';
                  if (isPraSekolah) {
                    // Tampilkan pesan peringatan
                    setExpiredJalurMessage('Tipe sekolah Pra Sekolah hanya bisa memilih jalur Reguler. Silahkan pilih tipe sekolah lain untuk jalur Prestasi.');
                    setShowJadwalExpiredDialog(true);
                    return;
                  }

                  // Set jalur pendaftaran langsung tanpa melalui event handler
                  setFormData(prev => ({
                    ...prev,
                    jalur_pendaftaran: 'prestasi'
                  }));

                  // Cek jadwal hanya jika perlu
                  if (isPrestasiExpiredStatus) {
                    setExpiredJalurMessage('Pendaftaran Jalur Prestasi sedang tidak aktif, silahkan pilih Jalur Pendaftaran yang lain');
                    setShowJadwalExpiredDialog(true);
                    setFormData(prev => ({
                      ...prev,
                      jalur_pendaftaran: ''
                    }));
                  }
                }}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="prestasi" className={`ml-2 text-sm ${isPrestasiExpiredStatus ? 'text-gray-400' : 'text-gray-700'}`}>
                Prestasi {isPrestasiExpiredStatus && <span className="text-xs text-red-500">(Tidak Aktif)</span>}
              </label>
            </div>
          )}

          {/* Jalur Mutasi - tetap tampilkan meskipun jadwal sudah berakhir */}
          <div className="flex items-center">
            <input
              type="radio"
              id="mutasi"
              name="jalur_pendaftaran"
              value="mutasi"
              checked={formData.jalur_pendaftaran === 'mutasi'}
              onChange={isMutasiExpiredStatus ? () => handleExpiredPathClick('mutasi') : handleJalurPendaftaranChange}
              onClick={() => {
                console.log('Mutasi diklik');
                // Cek apakah tipe sekolah adalah Pra Sekolah
                const isPraSekolah = selectedTipeSekolah === '111' || selectedManualTipeSekolah === '111';
                if (isPraSekolah) {
                  // Tampilkan pesan peringatan
                  setExpiredJalurMessage('Tipe sekolah Pra Sekolah hanya bisa memilih jalur Reguler. Silahkan pilih tipe sekolah lain untuk jalur Mutasi.');
                  setShowJadwalExpiredDialog(true);
                  return;
                }

                // Set jalur pendaftaran langsung tanpa melalui event handler
                setFormData(prev => ({
                  ...prev,
                  jalur_pendaftaran: 'mutasi'
                }));

                // Cek jadwal hanya jika perlu
                if (isMutasiExpiredStatus) {
                  setExpiredJalurMessage('Pendaftaran Jalur Mutasi sedang tidak aktif, silahkan pilih Jalur Pendaftaran yang lain');
                  setShowJadwalExpiredDialog(true);
                  setFormData(prev => ({
                    ...prev,
                    jalur_pendaftaran: ''
                  }));
                }
              }}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500"
            />
            <label htmlFor="mutasi" className={`ml-2 text-sm ${isMutasiExpiredStatus ? 'text-gray-400' : 'text-gray-700'}`}>
              Mutasi {isMutasiExpiredStatus && <span className="text-xs text-red-500">(Tidak Aktif)</span>}
            </label>
          </div>

          {/* Jalur Afirmasi - tetap tampilkan meskipun jadwal sudah berakhir */}
          <div className="flex items-center">
            <input
              type="radio"
              id="afirmasi"
              name="jalur_pendaftaran"
              value="afirmasi"
              checked={formData.jalur_pendaftaran === 'afirmasi'}
              onChange={isAfirmasiExpiredStatus ? () => handleExpiredPathClick('afirmasi') : handleJalurPendaftaranChange}
              onClick={() => {
                console.log('Afirmasi diklik');
                // Cek apakah tipe sekolah adalah Pra Sekolah
                const isPraSekolah = selectedTipeSekolah === '111' || selectedManualTipeSekolah === '111';
                if (isPraSekolah) {
                  // Tampilkan pesan peringatan
                  setExpiredJalurMessage('Tipe sekolah Pra Sekolah hanya bisa memilih jalur Reguler. Silahkan pilih tipe sekolah lain untuk jalur Afirmasi.');
                  setShowJadwalExpiredDialog(true);
                  return;
                }

                // Set jalur pendaftaran langsung tanpa melalui event handler
                setFormData(prev => ({
                  ...prev,
                  jalur_pendaftaran: 'afirmasi'
                }));

                // Cek jadwal hanya jika perlu
                if (isAfirmasiExpiredStatus) {
                  setExpiredJalurMessage('Pendaftaran Jalur Afirmasi sedang tidak aktif, silahkan pilih Jalur Pendaftaran yang lain');
                  setShowJadwalExpiredDialog(true);
                  setFormData(prev => ({
                    ...prev,
                    jalur_pendaftaran: ''
                  }));
                }
              }}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500"
            />
            <label htmlFor="afirmasi" className={`ml-2 text-sm ${isAfirmasiExpiredStatus ? 'text-gray-400' : 'text-gray-700'}`}>
              Afirmasi {isAfirmasiExpiredStatus && <span className="text-xs text-red-500">(Tidak Aktif)</span>}
            </label>
          </div>

          {/* Jalur Reguler - tetap tampilkan meskipun jadwal sudah berakhir */}
          <div className="flex items-center">
            <input
              type="radio"
              id="reguler"
              name="jalur_pendaftaran"
              value="reguler"
              checked={formData.jalur_pendaftaran === 'reguler'}
              onChange={(e) => {
                // Jika sudah terpilih, tidak perlu melakukan apapun
                if (formData.jalur_pendaftaran === 'reguler') return;

                // Jika jalur sudah expired, tampilkan dialog
                if (isRegulerExpiredStatus) {
                  handleExpiredPathClick('reguler');
                  return;
                }

                // Jika belum terpilih dan tidak expired, lakukan perubahan
                setFormData(prev => ({
                  ...prev,
                  jalur_pendaftaran: 'reguler'
                }));

                setIsRegularPath(true);
              }}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500"
            />
            <label htmlFor="reguler" className={`ml-2 text-sm ${isRegulerExpiredStatus ? 'text-gray-400' : 'text-gray-700'}`}>
              Reguler {isRegulerExpiredStatus && <span className="text-xs text-red-500">(Tidak Aktif)</span>}
            </label>
          </div>
        </div>
      </div>
    );
  };

  // Handler untuk checkbox sekolah tidak ada di daftar
  const handleCheckboxChange = (e) => {
    const isChecked = e.target.checked;
    setIsCheckboxChecked(isChecked);

    if (isChecked) {
      // Reset pilihan sekolah jika checkbox dicentang
      setFormData(prev => ({
        ...prev,
        id_sekolah_asal: null, // Kosongkan id_sekolah_asal
        sekolah_asal: '', // Kosongkan sekolah_asal, akan diisi melalui input manual
        pilihan_sekolah: [] // Reset pilihan sekolah
      }));
      setSearchSekolah(''); // Reset input pencarian sekolah
      setSelectedTipeSekolah(''); // Reset dropdown tipe sekolah atas
      setNearbySchools([]); // Reset daftar sekolah terdekat

      // Reset UI dropdown sekolah asal
      const dropdownElement = document.getElementById('pilih_tksd');
      if (dropdownElement) {
        dropdownElement.value = ''; // Reset nilai dropdown ke default
      }
    } else {
      // Reset input manual jika checkbox tidak dicentang
      setFormData(prev => ({
        ...prev,
        sekolah_asal: '', // Kosongkan sekolah_asal
        id_tipe_sekolah_asal: null // Reset tipe sekolah
      }));
      setSelectedManualTipeSekolah(''); // Reset dropdown tipe sekolah manual
    }
  };

  // Fungsi untuk menangani perubahan tipe sekolah manual
  const handleManualTipeSekolahChange = async (e) => {
    const selectedValue = e.target.value;
    setSelectedManualTipeSekolah(selectedValue);

    // Reset popup jadwal berakhir
    setShowJadwalExpiredDialog(false);

    // Tampilkan jalur pendaftaran jika tipe sekolah dipilih
    setShowJalurPendaftaran(!!selectedValue);

    // Update jalur pendaftaran yang tersedia berdasarkan tipe sekolah asal
    if (['112', '122', '211', '212', '221', '222'].includes(selectedValue)) {
      // Jika memilih TK, RA, SD, atau MI, tampilkan semua jalur pendaftaran
      setAvailableJalurPendaftaran(['domisili', 'prestasi', 'mutasi', 'afirmasi', 'reguler']);
    } else {
      // Jika tidak memilih apa-apa atau tipe lain, tampilkan hanya jalur domisili
      setAvailableJalurPendaftaran(['domisili']);
    }

    // Update formData dengan nilai tipe sekolah manual
    setFormData(prev => ({
      ...prev,
      id_tipe_sekolah_asal: selectedValue ? parseInt(selectedValue) : null,
      // jalur_pendaftaran: '', // Reset jalur pendaftaran ke kosong
      pilihan_sekolah: [] // Reset pilihan sekolah juga
    }));

    // Ambil data sekolah berdasarkan tipe sekolah yang dipilih
    if (selectedValue) {
      try {
        // Tentukan tipe sekolah yang akan ditampilkan berdasarkan jalur pendaftaran dan tipe sekolah asal sesuai permintaan.
        let tipeToFetch;

        // Jalur Domisili (default)
        if (['112', '122'].includes(selectedValue)) {
          // Jika TK (112) atau RA (122), tampilkan SD Negeri (211) dan SD Swasta (212)
          tipeToFetch = ['211', '212']; // SDN dan SDS
        } else if (['211', '212', '221', '222'].includes(selectedValue)) {
          // Jika SD/MI (211, 212, 221, 222), tampilkan SMP Negeri (311) dan SMP Swasta (312)
          tipeToFetch = ['311', '312']; // SMPN dan SMPS
        } else {
          tipeToFetch = selectedValue;
        }

        if (formData.jalur_pendaftaran == 'reguler') {
          // Jalur Domisili (default)
          if (['112', '122'].includes(selectedValue)) {
            // Jika TK (112) atau RA (122), tampilkan SD Swasta (212)
            tipeToFetch = ['212']; //SDS
          } else if (['211', '212', '221', '222'].includes(selectedValue)) {
            // Jika SD/MI (211, 212, 221, 222), SMP Swasta (312)
            tipeToFetch = ['312']; //  SMPS
          } else {
            tipeToFetch = selectedValue;
          }
        }

        if (Array.isArray(tipeToFetch)) {
          let allSchools = [];

          for (const tipe of tipeToFetch) {
            const response = await axios.get(`${import.meta.env.VITE_API_URL}/sekolah/tipe/${tipe}`);
            if (response.data && response.data.length > 0) {
              const filteredSekolah = response.data.map(school => ({
                id: school.id_sekolah,
                name: school.nama,
                tipe: tipe, // simpan tipe
                distance: calculateDistance(
                  formData.latitude || center.lat,
                  formData.longitude || center.lng,
                  school.latitude,
                  school.longitude
                )
              }));
              allSchools = [...allSchools, ...filteredSekolah];
            }
          }

          // Urutkan: prioritas ke yang tipe-nya berakhiran 1, lalu berdasarkan jarak
          allSchools.sort((a, b) => {
            const aEndsWith1 = a.tipe.toString().endsWith('1') ? 0 : 1;
            const bEndsWith1 = b.tipe.toString().endsWith('1') ? 0 : 1;

            if (aEndsWith1 !== bEndsWith1) {
              return aEndsWith1 - bEndsWith1; // yang berakhiran 1 duluan
            }

            return a.distance - b.distance; // jika sama, urutkan berdasarkan jarak
          });

          setNearbySchools(allSchools);
        } else {
          await fetchSekolahByTipe(tipeToFetch);
        }
      } catch (error) {
        console.error('Error mengambil data sekolah:', error);
        setNearbySchools([]);
      }
    } else {
      setNearbySchools([]);
    }
  };

  // Fungsi untuk mengecek apakah jadwal mutasi TK/RA sudah berakhir
  const isMutasiTKJadwalExpired = () => {
    if (!jadwalMutasiTK.tanggal_mulai || !jadwalMutasiTK.tanggal_selesai) {
      // Debug log dihapus
      return false;
    }

    const currentTime = moment();
    const endTime = moment(jadwalMutasiTK.tanggal_selesai);
    const result = currentTime.isAfter(endTime) || jadwalMutasiTK.status !== 1;

    // Debug log dihapus

    // Jadwal berakhir jika waktu sekarang sudah melewati tanggal_selesai
    // atau status jadwal tidak aktif (status !== 1)
    return result;
  };

  // Fungsi untuk mengecek apakah jadwal mutasi SD/MI sudah berakhir
  const isMutasiSDJadwalExpired = () => {
    if (!jadwalMutasiSD.tanggal_mulai || !jadwalMutasiSD.tanggal_selesai) {
      // Debug log dihapus
      return false;
    }

    const currentTime = moment();
    const endTime = moment(jadwalMutasiSD.tanggal_selesai);
    const result = currentTime.isAfter(endTime) || jadwalMutasiSD.status !== 1;

    // Debug log dihapus

    // Jadwal berakhir jika waktu sekarang sudah melewati tanggal_selesai
    // atau status jadwal tidak aktif (status !== 1)
    return result;
  };

  // Fungsi untuk mengecek apakah jadwal afirmasi TK/RA sudah berakhir
  const isAfirmasiTKJadwalExpired = () => {
    if (!jadwalAfirmasiTK.tanggal_mulai || !jadwalAfirmasiTK.tanggal_selesai) {
      console.log('Debug: Data jadwal afirmasi TK/RA tidak lengkap');
      return false;
    }

    const currentTime = moment();
    const endTime = moment(jadwalAfirmasiTK.tanggal_selesai);
    const result = currentTime.isAfter(endTime) || jadwalAfirmasiTK.status !== 1;

    // Debug log dihapus

    // Jadwal berakhir jika waktu sekarang sudah melewati tanggal_selesai
    // atau status jadwal tidak aktif (status !== 1)
    return result;
  };

  // Fungsi untuk mengecek apakah jadwal afirmasi SD/MI sudah berakhir
  const isAfirmasiSDJadwalExpired = () => {
    if (!jadwalAfirmasiSD.tanggal_mulai || !jadwalAfirmasiSD.tanggal_selesai) {
      // Debug log dihapus
      return false;
    }

    const currentTime = moment();
    const endTime = moment(jadwalAfirmasiSD.tanggal_selesai);
    const result = currentTime.isAfter(endTime) || jadwalAfirmasiSD.status !== 1;

    // Debug log dihapus

    // Jadwal berakhir jika waktu sekarang sudah melewati tanggal_selesai
    // atau status jadwal tidak aktif (status !== 1)
    return result;
  };

  // Fungsi untuk mengecek apakah jadwal reguler sudah berakhir
  const isRegulerJadwalExpired = () => {
    if (!jadwalReguler.tanggal_mulai || !jadwalReguler.tanggal_selesai) return false;

    const currentTime = moment();
    const endTime = moment(jadwalReguler.tanggal_selesai);

    // Jadwal berakhir jika waktu sekarang sudah melewati tanggal_selesai
    // atau status jadwal tidak aktif (status !== 1)
    return currentTime.isAfter(endTime) || jadwalReguler.status !== 1;
  };

  // 
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={true}
        closeOnClick={true}
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
      />
      <Header />
      <Navbar />

      {/* Banner Section */}
      <div className="relative h-[300px] md:h-[400px] overflow-hidden">
        <img
          src={asset.banner1}
          alt="Banner Pendaftaran"
          className="w-full h-full object-cover brightness-50 transform scale-105 hover:scale-110 transition-transform duration-700"
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-40">
          <h1 className="text-4xl md:text-6xl font-bold text-white text-center mb-4 animate-fade-in">
            PENDAFTARAN
          </h1>
          <div className="w-24 h-1 bg-blue-500 rounded-full animate-width"></div>
        </div>
      </div>

      {/* Content Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          {isSuccess ? (
            <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-8 text-center">
              <div className="mb-6">
                <svg className="mx-auto h-12 w-12 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                Akun Telah Berhasil Dibuat!
              </h2>
              {infoAkun && (
                <div className="bg-gray-50 p-4 rounded-lg mb-6 text-center">
                  <div className="mb-3">
                    <span className="font-semibold">Username:</span>
                    <div className="text-blue-600 mt-1 text-lg">{infoAkun.username}</div>
                  </div>
                  <div>
                    <span className="font-semibold">Password:</span>
                    <div className="text-blue-600 mt-1 text-lg">{infoAkun.username}</div>
                  </div>
                </div>
              )}
              <p className="text-gray-600 mb-8">
                Silahkan klik tombol login di bawah ini untuk masuk ke akun Anda.
              </p>
              <div className="flex flex-col gap-4 justify-center items-center">
                <a
                  href="/login"
                  className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  Login Sekarang
                </a>
                <button
                  onClick={handleBack}
                  className="px-6 py-3 text-gray-600 hover:text-gray-800 transition-colors"
                >
                  Kembali ke Form Pendaftaran
                </button>
              </div>
            </div>
          ) : hasFormData ? (
            <div className='bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden'>
              <div className='p-8'>
                <h2 className='text-2xl md:text-3xl text-center font-bold text-gray-800 mb-10'>
                  Pendaftaran
                </h2>

                {isLuarBlitarScheduleActive && (
                  <div className="flex items-center gap-2 mb-6">
                    <div className="bg-gray-50 p-4 rounded-md w-full border border-gray-100">
                      <CheckboxField
                        name="isWargaBlitar"
                        defaultChecked={true}
                        onChange={handleChange}
                        label={<span>Mendaftar sebagai warga <span className="font-bold">Kabupaten Blitar</span></span>}
                        className="text-sm"
                      />
                    </div>
                  </div>
                )}

                <form className="space-y-4" onSubmit={handleSubmit}>
                  {/* Data Diri */}
                  <div className="flex items-center gap-4 mb-6">
                    <FaUser icon="fa-solid fa-user" className='h-6 w-6' />
                    <h3 className='text-xl font-bold'>Data Diri</h3>
                  </div>

                  <div className="flex flex-col md:flex-row md:items-start gap-2 md:gap-4">
                    <label className="w-full md:w-1/4 text-sm font-medium text-gray-700">
                      NIK
                    </label>
                    <div className="w-full md:w-3/4 flex">
                      <input
                        type="text"
                        id="nik"
                        name="nik"
                        value={nik} // Gunakan state nik langsung
                        onChange={handleNikChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-l-lg focus:outline-none focus:border-blue-500"
                        placeholder="Masukkan NIK"
                      />
                      <button
                        type="button"
                        onClick={handlePeriksaNik}
                        disabled={loading || nik.length !== 16 || !isWargaBlitar}
                        className={`px-4 py-2 bg-blue-500 text-white rounded-r-lg focus:outline-none focus:shadow-outline hover:bg-blue-600 transition-colors ${loading || nik.length !== 16 || !isWargaBlitar ? 'opacity-50 cursor-not-allowed' : ''} flex items-center gap-2`}
                      >
                        {loading ? (
                          <>
                            <span className="animate-spin h-4 w-4 border-2 border-white rounded-full border-t-transparent"></span>
                            <span>Memeriksa...</span>
                          </>
                        ) : (
                          <>
                            <FaSearch className="w-4 h-4" />
                            <span>Periksa</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                  {error && (
                    <div className="text-red-500 text-sm mt-1">
                      {error}
                    </div>
                  )}
                  {nik && nik.length !== 16 && (
                    <div className="text-red-500 text-sm mt-1">
                      NIK harus terdiri dari 16 digit
                    </div>
                  )}

                  {(!isWargaBlitar || isDataVerified) && (
                    <>
                      <div className="flex flex-col md:flex-row md:items-start gap-2 md:gap-4">
                        <label className="w-full md:w-1/4 text-sm font-medium text-gray-700">
                          NISN
                        </label>
                        <div className="w-full md:w-3/4">
                          <input
                            type="text"
                            id="nisn"
                            name="nisn"
                            value={formData.nisn || ''}
                            onChange={handleChange}
                            readOnly={isWargaBlitar && isDataVerified}
                            className={`w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500 ${isWargaBlitar && isDataVerified ? 'bg-gray-100' : 'bg-white'}`}
                          />
                        </div>
                      </div>
                      <div className="flex flex-col md:flex-row md:items-start gap-2 md:gap-4">
                        <label className="w-full md:w-1/4 text-sm font-medium text-gray-700">
                          Nama Siswa
                        </label>
                        <div className="w-full md:w-3/4">
                          <input
                            type="text"
                            id="nama_siswa"
                            name="nama_siswa"
                            value={formData.nama_siswa || ''}
                            onChange={handleChange}
                            readOnly={isWargaBlitar && isDataVerified}
                            className={`w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500 ${isWargaBlitar && isDataVerified ? 'bg-gray-100' : 'bg-white'}`}
                          />
                        </div>
                      </div>
                      <div className="flex flex-col md:flex-row md:items-start gap-2 md:gap-4">
                        <label className="w-full md:w-1/4 text-sm font-medium text-gray-700">
                          Jenis Kelamin
                        </label>
                        <div className="w-full md:w-3/4 flex gap-4">
                          <label className="flex items-center cursor-pointer">
                            <input
                              type="radio"
                              name="jenis_kelamin"
                              value="LAKI-LAKI"
                              checked={formData.jenis_kelamin === 'LAKI-LAKI'}
                              onChange={handleChange}
                              disabled={isWargaBlitar && isDataVerified}
                              className="form-radio mr-2"
                            />
                            <span>Laki-laki</span>
                          </label>
                          <label className="flex items-center cursor-pointer">
                            <input
                              type="radio"
                              name="jenis_kelamin"
                              value="PEREMPUAN"
                              checked={formData.jenis_kelamin === 'PEREMPUAN'}
                              onChange={handleChange}
                              disabled={isWargaBlitar && isDataVerified}
                              className="form-radio mr-2"
                            />
                            <span>Perempuan</span>
                          </label>
                        </div>
                      </div>
                      <div className="flex flex-col md:flex-row md:items-start gap-2 md:gap-4">
                        <label className="w-full md:w-1/4 text-sm font-medium text-gray-700">
                          Tempat Lahir
                        </label>
                        <div className="w-full md:w-3/4">
                          <input
                            type="text"
                            id="tempat_lahir"
                            name="tempat_lahir"
                            value={formData.tempat_lahir || ''}
                            onChange={handleChange}
                            readOnly={isWargaBlitar && isDataVerified}
                            className={`w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500 ${isWargaBlitar && isDataVerified ? 'bg-gray-100' : 'bg-white'}`}
                          />
                        </div>
                      </div>
                      <div className="flex flex-col md:flex-row md:items-start gap-2 md:gap-4">
                        <label className="w-full md:w-1/4 text-sm font-medium text-gray-700">
                          Tanggal Lahir
                        </label>
                        <div className="w-full md:w-3/4">
                          <input
                            type="date"
                            id="tanggal_lahir"
                            name="tanggal_lahir"
                            value={formData.tanggal_lahir || ''}
                            onChange={handleChange}
                            readOnly={isWargaBlitar && isDataVerified}
                            className={`w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500 ${isWargaBlitar && isDataVerified ? 'bg-gray-100' : 'bg-white'}`}
                          />
                        </div>
                      </div>
                      <div className="flex flex-col md:flex-row md:items-start gap-2 md:gap-4">
                        <label className="w-full md:w-1/4 text-sm font-medium text-gray-700">
                          Nama Ayah
                        </label>
                        <div className="w-full md:w-3/4">
                          <input
                            type="text"
                            id="nama_ayah"
                            name="nama_ayah"
                            value={formData.nama_ayah || ''}
                            onChange={handleChange}
                            readOnly={isWargaBlitar && isDataVerified}
                            className={`w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500 ${isWargaBlitar && isDataVerified ? 'bg-gray-100' : 'bg-white'}`}
                          />
                        </div>
                      </div>
                      <div className="flex flex-col md:flex-row md:items-start gap-2 md:gap-4">
                        <label className="w-full md:w-1/4 text-sm font-medium text-gray-700">
                          Nama Ibu
                        </label>
                        <div className="w-full md:w-3/4">
                          <input
                            type="text"
                            id="nama_ibu"
                            name="nama_ibu"
                            value={formData.nama_ibu || ''}
                            onChange={handleChange}
                            readOnly={isWargaBlitar && isDataVerified}
                            className={`w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500 ${isWargaBlitar && isDataVerified ? 'bg-gray-100' : 'bg-white'}`}
                          />
                        </div>
                      </div>
                      <div className="flex flex-col md:flex-row md:items-start gap-2 md:gap-4">
                        <label className="w-full md:w-1/4 text-sm font-medium text-gray-700">
                          Nomor Telepon
                        </label>
                        <div className="w-full md:w-3/4">
                          <input
                            type="text"
                            id="nomor_telepon"
                            name="nomor_telepon"
                            value={formData.nomor_telepon || ''}
                            onChange={handleChange}
                            // readOnly={isWargaBlitar && isDataVerified}
                            className={`w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500`} // ${isWargaBlitar && isDataVerified ? 'bg-gray-100' : 'bg-white'}
                          />
                        </div>
                      </div>
                      <div className="flex flex-col md:flex-row md:items-start gap-2 md:gap-4">
                        <label className="w-full md:w-1/4 text-sm font-medium text-gray-700">
                          Alamat
                        </label>
                        <div className="w-full md:w-3/4">
                          <textarea
                            id="alamat"
                            name="alamat"
                            value={formData.alamat || ''}
                            onChange={handleAlamatChange}
                            readOnly={isWargaBlitar && isDataVerified}
                            className={`w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500 ${isWargaBlitar && isDataVerified ? 'bg-gray-100' : 'bg-white'}`}
                          />
                        </div>
                      </div>
                      <div className="flex flex-col md:flex-row md:items-start gap-2 md:gap-4">
                        <label className="w-full md:w-1/4 text-sm font-medium text-gray-700">
                          Provinsi
                        </label>
                        <div className="w-full md:w-3/4">
                          <select
                            id="provinsi"
                            name="provinsi"
                            value={formData.id_provinsi || ''}
                            onChange={handleProvinsiChange}
                            disabled={isWargaBlitar && isDataVerified}
                            className={`w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500 ${isWargaBlitar && isDataVerified ? 'bg-gray-100' : 'bg-white'}`}
                          >
                            <option value="">Pilih Provinsi</option>
                            {provinsiOptions.map(prov => (
                              <option key={prov.value} value={prov.value}>{prov.label}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div className="flex flex-col md:flex-row md:items-start gap-2 md:gap-4">
                        <label className="w-full md:w-1/4 text-sm font-medium text-gray-700">
                          Kabupaten/Kota
                        </label>
                        <div className="w-full md:w-3/4">
                          <select
                            id="kabupaten_kota"
                            name="kabupaten_kota"
                            value={formData.id_kabupaten_kota || ''}
                            onChange={handleKabupatenChange}
                            disabled={isWargaBlitar && isDataVerified || !formData.id_provinsi}
                            className={`w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500 ${isWargaBlitar && isDataVerified ? 'bg-gray-100' : 'bg-white'}`}
                          >
                            <option value="">Pilih Kabupaten/Kota</option>
                            {kabupatenKotaOptions.map(kab => (
                              <option key={kab.value} value={kab.value}>{kab.label}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div className="flex flex-col md:flex-row md:items-start gap-2 md:gap-4">
                        <label className="w-full md:w-1/4 text-sm font-medium text-gray-700">
                          Kecamatan
                        </label>
                        <div className="w-full md:w-3/4">
                          <select
                            id="kecamatan"
                            name="kecamatan"
                            value={formData.id_kecamatan || ''}
                            onChange={handleKecamatanChange}
                            disabled={isWargaBlitar && isDataVerified || !formData.id_kabupaten_kota}
                            className={`w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500 ${isWargaBlitar && isDataVerified ? 'bg-gray-100' : 'bg-white'}`}
                          >
                            <option value="">Pilih Kecamatan</option>
                            {kecamatanOptions.map(kec => (
                              <option key={kec.value} value={kec.value}>{kec.label}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div className="flex flex-col md:flex-row md:items-start gap-2 md:gap-4">
                        <label className="w-full md:w-1/4 text-sm font-medium text-gray-700">
                          Kelurahan/Desa
                        </label>
                        <div className="w-full md:w-3/4">
                          <select
                            id="kelurahan_desa"
                            name="kelurahan_desa"
                            value={formData.id_kelurahan || ''}
                            onChange={handleKelurahanChange}
                            disabled={isWargaBlitar && isDataVerified || !formData.id_kecamatan}
                            className={`w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500 ${isWargaBlitar && isDataVerified ? 'bg-gray-100' : 'bg-white'}`}
                          >
                            <option value="">Pilih Kelurahan/Desa</option>
                            {kelurahanOptions.map(kel => (
                              <option key={kel.value} value={kel.value}>{kel.label}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                      {/* <div className="flex flex-col md:flex-row md:items-start gap-2 md:gap-4">
                        <label className="w-full md:w-1/4 text-sm font-medium text-gray-700">
                          GPS Lokasi
                        </label>
                        <div className="w-full md:w-3/4 flex">
                          <input
                            type="text"
                            id="gps_lokasi"
                            name="gps_lokasi"
                            value={gpsLokasi}
                            onChange={handleGpsLokasiChange}
                            className="w-full px-4 py-2 border border-gray-300 rounded-l-lg focus:outline-none focus:border-blue-500"
                            placeholder="Masukkan koordinat atau gunakan tombol Cari"
                          />
                          <button
                            type="button"
                            onClick={handleSearchLocation}
                            className="px-4 py-2 bg-blue-500 text-white rounded-r-lg focus:outline-none focus:shadow-outline hover:bg-blue-600 transition-colors"
                          >
                            Cari
                          </button>
                        </div>
                      </div> */}
                      <div className="mb-4">
                        <Maps
                          center={centerMap}
                          coordinates={coordinatesMap}
                          address={addressMap}
                          mapType={mapTypeMap}
                          setMapType={setMapTypeMap}
                          isLocating={isLocatingMap}
                          onMapLoad={handleMapLoadMap}
                          isMapLoaded={isMapLoadedMap}
                          containerStyle={containerStyleMap}
                          areaOptions={areaOptionsMap}
                          setCoordinates={setCoordinatesMap}
                          setAddress={setAddressMap}
                          additionalMarkers={schoolMarkers}
                        />
                        <div className="mt-4 grid grid-cols-2 gap-4">
                          <div className="bg-gray-50 p-3 rounded">
                            <span className="font-medium text-sm text-gray-700">Latitude:</span>
                            <div className="mt-1 font-mono text-sm">
                              {formData.latitude ? parseFloat(formData.latitude).toFixed(6) : coordinatesMap ? coordinatesMap.lat.toFixed(6) : '-'}
                            </div>
                          </div>
                          <div className="bg-gray-50 p-3 rounded">
                            <span className="font-medium text-sm text-gray-700">Longitude:</span>
                            <div className="mt-1 font-mono text-sm">
                              {formData.longitude ? parseFloat(formData.longitude).toFixed(6) : coordinatesMap ? coordinatesMap.lng.toFixed(6) : '-'}
                            </div>
                          </div>
                        </div>
                      </div>

                    </>
                  )}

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
                            value={selectedTipeSekolah}
                            onChange={handleTipeSekolahChange}
                            className={`w-full md:w-1/3 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500 ${isCheckboxChecked ? 'bg-gray-100' : 'bg-white'}`}
                            disabled={isCheckboxChecked}
                          >
                            <option value="">Pilih Sekolah Asal</option>
                            {(isRegularPath ? modifiedTipeSekolahOptions : filteredTipeSekolahOptions).map(option => (
                              <option
                                key={option.value}
                                value={option.value}
                              >
                                {option.label}
                              </option>
                            ))}
                          </select>

                          {isRegularPath && selectedTipeSekolah === '111' ? (
                            <input
                              type="text"
                              name="sekolah_asal"
                              value={formData.sekolah_asal || ''}
                              onChange={(e) => {
                                const value = e.target.value;
                                setFormData(prev => ({
                                  ...prev,
                                  sekolah_asal: value,
                                  id_sekolah_asal: 0 // Mengisi id_sekolah_asal dengan nilai 0 untuk menandakan input manual
                                }));
                              }}
                              placeholder='Masukan nama sekolah asal'
                              className='w-full md:w-2/3 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500'
                            />
                          ) : (
                            <div className="relative sekolah-dropdown-container w-full md:w-2/3">
                              <input
                                type="text"
                                className={`w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500 ${isCheckboxChecked ? 'bg-gray-100' : 'bg-white'}`}
                                placeholder="Cari dan pilih sekolah..."
                                value={searchSekolah}
                                onChange={(e) => {
                                  setSearchSekolah(e.target.value);
                                  setShowSekolahDropdown(true);

                                  // Update formData berdasarkan tipe sekolah yang dipilih
                                  if (selectedTipeSekolah === '111') {
                                    // Jika Pra Sekolah, simpan input langsung ke sekolah_asal
                                    setFormData(prev => ({
                                      ...prev,
                                      sekolah_asal: e.target.value,
                                      id_sekolah_asal: null
                                    }));
                                  } else {
                                    // Jika bukan Pra Sekolah, kosongkan sekolah_asal
                                    setFormData(prev => ({
                                      ...prev,
                                      sekolah_asal: '',
                                      id_sekolah_asal: e.target.value
                                    }));
                                  }
                                }}
                                onFocus={() => setShowSekolahDropdown(true)}
                                disabled={!selectedTipeSekolah || isCheckboxChecked}
                              />

                              {/* Dropdown hasil pencarian */}
                              {showSekolahDropdown && selectedTipeSekolah && !isCheckboxChecked && (
                                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
                                  {/* Input pencarian sticky */}
                                  <div className="sticky top-0 bg-white border-b border-gray-200 p-2">
                                    <input
                                      type="text"
                                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500"
                                      placeholder="Ketik untuk mencari..."
                                      value={searchSekolah}
                                      onChange={(e) => setSearchSekolah(e.target.value)}
                                      onClick={(e) => e.stopPropagation()}
                                    />
                                  </div>

                                  {/* Daftar hasil pencarian */}
                                  {filteredSekolahOptions.length > 0 ? (
                                    filteredSekolahOptions.map(sekolah => (
                                      <div
                                        key={sekolah.value}
                                        className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                                        onClick={() => handleSekolahSelect(sekolah.value, sekolah.label)}
                                      >
                                        {sekolah.label}
                                      </div>
                                    ))
                                  ) : (
                                    <div className="px-4 py-2 text-gray-500">
                                      Tidak ada sekolah yang ditemukan
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Checkbox untuk sekolah tidak ada di daftar - disembunyikan untuk Pra Sekolah */}
                        {selectedTipeSekolah !== '111' && (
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
                        {isCheckboxChecked && (
                          <div className="flex flex-col md:flex-row gap-4 mt-2">
                            <select
                              className="w-full md:w-1/3 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500"
                              value={selectedManualTipeSekolah}
                              onChange={handleManualTipeSekolahChange}
                            >
                              <option value="">Pilih Tipe Sekolah Asal</option>
                              {(isRegularPath ? modifiedTipeSekolahOptions : filteredTipeSekolahOptions).map(option => (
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
                              // value={formData.sekolah_asal || ''}
                              onChange={handleInputChange}
                              placeholder='Masukan nama sekolah asal'
                              className='w-full md:w-2/3 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500'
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
                        {renderJalurPendaftaran()}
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
                    {(!isWargaBlitar || isDataVerified) && (
                      <div className="flex flex-col md:flex-row md:items-start gap-2 md:gap-4">
                        <label className="w-full md:w-1/4 text-sm font-medium text-gray-700">
                          Pilihan Sekolah
                        </label>
                        {(formData.id_tipe_sekolah_asal || (isRegularPath && selectedTipeSekolah === 'pra-sekolah')) ? (
                          <div className="w-full md:w-3/4">
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-sm font-medium text-gray-700">Daftar Sekolah Terdekat</span>
                              <span className="text-sm text-gray-500">
                                Sisa pilihan: {3 - formData.pilihan_sekolah.length}
                              </span>
                            </div>
                            {nearbySchools.length > 0 ? (
                              <div className="flex flex-col gap-3">
                                {nearbySchools.slice(0, 15).map((school) => (
                                  <label key={school.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                                    <div className="flex items-center">
                                      <input
                                        type="checkbox"
                                        name="pilihan_sekolah"
                                        value={school.id}
                                        checked={formData.pilihan_sekolah.includes(school.id)}
                                        onChange={(e) => handleSekolahChange(school.id)}
                                        disabled={!formData.pilihan_sekolah.includes(school.id) && formData.pilihan_sekolah.length >= 3}
                                        className="form-checkbox mr-3 h-4 w-4 text-blue-500"
                                      />
                                      <span>{school.name}</span>
                                    </div>
                                    <span className="text-sm text-gray-500">{school.distance} KM</span>
                                  </label>
                                ))}
                              </div>
                            ) : (
                              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                                <p className="text-sm text-yellow-700">
                                  Belum ada sekolah yang tersedia untuk tipe sekolah yang dipilih.
                                </p>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="w-full md:w-3/4">
                            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                              <p className="text-sm text-yellow-700">
                                Silakan pilih tipe sekolah asal terlebih dahulu untuk melihat pilihan sekolah yang tersedia.
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Pernyataan Persetujuan */}
                  <div className="mt-8 border-t pt-6">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="pernyataan"
                        name="pernyataan"
                        checked={formData.pernyataan || false}
                        onChange={(e) => {
                          setFormData({
                            ...formData,
                            pernyataan: e.target.checked
                          });
                        }}
                        className="form-checkbox h-5 w-5 text-blue-500"
                      />
                      <label htmlFor="pernyataan" className="ml-2 text-sm text-gray-700">
                        Dengan ini saya menyatakan bahwa data yang saya masukkan adalah benar dan dapat dipertanggungjawabkan. Saya bersedia menerima sanksi apabila terbukti data yang saya berikan tidak benar.
                      </label>
                    </div>
                  </div>

                  {/* Tombol Submit */}
                  {(!isWargaBlitar || isDataVerified) && (
                    <div className="flex justify-end mt-8">
                      <SaveButton
                        type="submit"
                        disabled={loading || !formData.pernyataan} // Tambahkan kondisi pernyataan
                      >
                        {loading ? 'Menyimpan...' : 'Simpan Data'}
                      </SaveButton>
                    </div>
                  )}
                </form>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-8 text-center">
              <p className="text-gray-600">Loading...</p>
            </div>
          )}
        </div>
      </div>

      <Footer />
      {showJadwalExpiredDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
          <div className="bg-white rounded-lg p-8 w-1/2">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              Peringatan
            </h2>
            <p className="text-gray-600 mb-8">
              {expiredJalurMessage}
            </p>
            <div className="flex justify-end gap-4">
              <button
                onClick={handleCloseJadwalExpiredDialog}
                className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                Pilih Jalur Pendaftaran Lain
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BuatAkun;