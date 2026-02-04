import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { InputField, SelectField, TextAreaField, CheckboxField } from '../../../components/forms/FormsVariant/Forms';
import { Radio, Button, Input } from "@material-tailwind/react";
import axios from 'axios';
import moment from 'moment';
import Maps from '../../../components/element/Card/Maps';
import { MdMyLocation, MdSearch } from "react-icons/md";
import { FaUniversity } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { calculateDistance } from '../../../utils/distance';
import SearchableSelect from '../../../components/forms/FormsVariant/Component/SearchableSelect';

const PendaftarForm = ({ formData = {}, onChange, isEditMode }) => {

  const [coordinates, setCoordinates] = useState(null);
  const [center, setCenter] = useState({ lat: -8.0952, lng: 112.1665 });
  const [address, setAddress] = useState(formData.alamat || '');
  const [sekolahPilihan, setSekolahPilihan] = useState(formData.sekolah_pilihan || []);
  const [gpsLocationName, setGpsLocationName] = useState('');
  const [mapType, setMapType] = useState('roadmap');
  const [isLocating, setIsLocating] = useState(false);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isCheckboxChecked, setIsCheckboxChecked] = useState(false);
  const [isLoadedState, setIsLoaded] = useState(true);
  const [isTelpReadOnly, setIsTelpReadOnly] = useState(true);  // State untuk readonly nomor telepon
  const [jalurPendaftaran, setJalurPendaftaran] = useState(formData.jalur_pendaftaran || ''); // State untuk jalur pendaftaran
  const [isSekolahTidakTerdaftar, setIsSekolahTidakTerdaftar] = useState(formData.isSekolahTidakTerdaftar || false);
  const [isRegularPath, setIsRegularPath] = useState(false);
  const [selectedManualTipeSekolah, setSelectedManualTipeSekolah] = useState(''); // Tipe sekolah manual yang dipilih
  const [isWargaBlitar, setIsWargaBlitar] = useState(true);
  const [isDataVerified, setIsDataVerified] = useState(false);
  // State untuk data wilayah
  const [provinsiOptions, setProvinsiOptions] = useState([
    { value: "", label: "-- PILIH PROVINSI --" }
  ]);
  const [kabupatenOptions, setKabupatenOptions] = useState([
    { value: "", label: "-- PILIH KAB/KOTA --" }
  ]);
  const [kecamatanOptions, setKecamatanOptions] = useState([
    { value: "", label: "-- PILIH KECAMATAN --" }
  ]);
  const [kelurahanOptions, setKelurahanOptions] = useState([
    { value: "", label: "-- PILIH KELURAHAN --" }
  ]);

  // State untuk data sekolah
  const [tipeSekolahOptions, setTipeSekolahOptions] = useState([]);
  const [sekolahOptions, setSekolahOptions] = useState([]);
  const [selectedTipeSekolah, setSelectedTipeSekolah] = useState('');
  const [nearbySchools, setNearbySchools] = useState([]);

  // State untuk loading
  const [isLoadingTipeSekolah, setIsLoadingTipeSekolah] = useState(false);
  const [isLoadingSekolah, setIsLoadingSekolah] = useState(false);

  // State untuk loading setiap select
  const [loadingState, setLoadingState] = useState({
    sekolah: false,
    tipeSekolah: false,
    sekolahData: false
  });

  // State untuk menyimpan sekolah yang diurutkan berdasarkan jarak
  const [sortedSekolah, setSortedSekolah] = useState([]);
  const [sekolahData, setSekolahData] = useState([]);
  const [isLoadingSekolahData, setIsLoadingSekolahData] = useState(false);

  // State untuk pencarian sekolah
  const [searchSekolah, setSearchSekolah] = useState('');
  const [showSekolahDropdown, setShowSekolahDropdown] = useState(false);

  // State untuk menyimpan tipe sekolah tujuan berdasarkan grup user
  const [idTipeSekolah, setIdTipeSekolah] = useState(null);

  // State untuk menyimpan jalur pendaftaran yang tersedia berdasarkan role user
  const [availableJalur, setAvailableJalur] = useState([
    { id: "1", label: "Domisili" },
    { id: "2", label: "Prestasi" },
    { id: "3", label: "Pindahan" },
    { id: "4", label: "Afirmasi" },
    { id: "5", label: "Reguler" }
  ]);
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


  // State untuk menentukan apakah sekolah asal dan tahun lulus ditampilkan
  const [showSekolahAsal, setShowSekolahAsal] = useState(true);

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

  // Panggil fungsi checkJadwalStatus saat komponen dimount
  useEffect(() => {
    checkJadwalStatus();
  }, []);

  // Fungsi untuk memfilter opsi sekolah berdasarkan pencarian
  const filteredSekolahOptions = useMemo(() => {
    if (!selectedTipeSekolah || !sekolahOptions) return [];
    if (!searchSekolah) return sekolahOptions;

    return sekolahOptions.filter(option =>
      option.label.toLowerCase().includes(searchSekolah.toLowerCase())
    );
  }, [searchSekolah, selectedTipeSekolah, sekolahOptions]);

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

  // Fungsi untuk mendapatkan headers dengan token
  const getHeaders = () => {
    try {
      const userDataString = localStorage.getItem('userData');
      if (!userDataString) {
        throw new Error('Data user tidak ditemukan');
      }

      const userData = JSON.parse(userDataString);
      const token = userData.token;

      if (!token) {
        throw new Error('Token tidak ditemukan');
      }

      const headers = new Headers();
      headers.append('Authorization', `Bearer ${token}`);
      headers.append('Content-Type', 'application/json');

      return headers;
    } catch (error) {
      console.error('Error getting headers:', error);
      toast.error('Sesi anda telah berakhir, silahkan login kembali');
      setTimeout(() => {
        localStorage.removeItem('userData');
        window.location.href = '/login';
      }, 2000);
      return new Headers();
    }
  };

  const handleSekolahChange = (value) => {
    // Cek apakah sekolah yang dipilih ada dalam daftar sekolah terdekat
    const selectedSchool = nearbySchools.find(school => school.id === value);

    setSekolahPilihan((prevPilihan) => {
      const pilihanBaru = [...prevPilihan];
      const sudahDipilih = pilihanBaru.includes(value);

      if (sudahDipilih) {
        // Hapus jika sudah dipilih sebelumnya
        const index = pilihanBaru.indexOf(value);
        pilihanBaru.splice(index, 1);
      } else if (pilihanBaru.length < 3) {
        // Tambahkan jika belum mencapai batas maksimal
        pilihanBaru.push(value);
      }

      // Kumpulkan jarak dari sekolah-sekolah yang dipilih
      const selectedSchools = nearbySchools.filter(school =>
        pilihanBaru.includes(school.id)
      );
      const distances = selectedSchools.map(school => school.distance);

      // Update formData melalui onChange
      onChange({
        ...formData,
        id_sekolah_tujuan: pilihanBaru,
        jarak_sekolah_tujuan: distances
      });

      return pilihanBaru;
    });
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

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (name === 'isWargaBlitar') {
      handleWargaBlitarChange(e);
    } else {
      // setFormData(prevData => ({
      //   ...prevData,
      //   [name]: type === 'checkbox' ? checked : value
      // }));
    }
  };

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

  // Fungsi untuk mengambil data provinsi
  const fetchProvinsi = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/provinsi`, {
        headers: getHeaders(),
        credentials: 'include'
      });

      if (!response.ok) {
        throw new Error('Gagal mengambil data provinsi');
      }

      const data = await response.json();
      console.log('Response Provinsi:', data); // Debug response

      const options = data.map(prov => ({
        value: prov.id_provinsi.toString(), // Konversi ke string
        label: prov.nama_provinsi
      }));

      console.log('Provinsi Options:', options); // Debug options

      setProvinsiOptions([
        { value: '', label: '-- PILIH PROVINSI --' },
        ...options
      ]);
    } catch (error) {
      console.error('Error:', error);
      toast.error('Gagal mengambil data provinsi');
    }
  };

  // Fungsi untuk mengambil data kabupaten berdasarkan provinsi
  const fetchKabupaten = async (provinsiId) => {
    // Validasi dan konversi provinsiId
    if (!provinsiId || typeof provinsiId === 'object') {
      setKabupatenOptions([{ value: '', label: '-- PILIH KAB/KOTA --' }]);
      return;
    }

    // Pastikan provinsiId adalah string
    const id = provinsiId.toString();
    console.log('Fetching kabupaten with ID:', id); // Debug ID

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/kabupaten-kota/provinsi/${id}`, {
        headers: getHeaders(),
        credentials: 'include'
      });

      if (!response.ok) {
        throw new Error('Gagal mengambil data kabupaten');
      }

      const data = await response.json();
      console.log('Response Kabupaten:', data); // Debug response

      const options = data.map(kab => ({
        value: kab.id_kabupaten_kota.toString(), // Konversi ke string
        label: kab.nama_kabupaten_kota
      }));

      console.log('Kabupaten Options:', options); // Debug options

      setKabupatenOptions([
        { value: '', label: '-- PILIH KAB/KOTA --' },
        ...options
      ]);
    } catch (error) {
      console.error('Error:', error);
      toast.error('Gagal mengambil data kabupaten');
    }
  };

  // Fungsi untuk mengambil data kecamatan berdasarkan kabupaten
  const fetchKecamatan = async (kabupatenId) => {
    if (!kabupatenId) {
      setKecamatanOptions([{ value: '', label: '-- PILIH KECAMATAN --' }]);
      return;
    }

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/kecamatan/kabupaten-kota/${kabupatenId}`, {
        headers: getHeaders(),
        credentials: 'include'
      });

      if (!response.ok) {
        throw new Error('Gagal mengambil data kecamatan');
      }

      const data = await response.json();
      const options = data.map(kec => ({
        value: kec.id_kecamatan.toString(), // Konversi ke string
        label: kec.nama_kecamatan
      }));

      console.log('Kecamatan Options:', options); // Debug options

      setKecamatanOptions([
        { value: '', label: '-- PILIH KECAMATAN --' },
        ...options
      ]);
    } catch (error) {
      console.error('Error:', error);
      toast.error('Gagal mengambil data kecamatan');
    }
  };

  // Fungsi untuk mengambil data kelurahan berdasarkan kecamatan
  const fetchKelurahan = async (kecamatanId) => {
    // Validasi dan konversi kecamatanId
    if (!kecamatanId || typeof kecamatanId === 'object') {
      setKelurahanOptions([{ value: '', label: '-- PILIH KELURAHAN --' }]);
      return;
    }

    // Pastikan kecamatanId adalah string
    const id = kecamatanId.toString();

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/kelurahan/kecamatan/${id}`, {
        headers: getHeaders(),
        credentials: 'include'
      });

      if (!response.ok) {
        throw new Error('Gagal mengambil data kelurahan');
      }

      const data = await response.json();
      const options = data.map(kel => ({
        value: kel.id_kelurahan.toString(), // Konversi ke string
        label: kel.nama_kelurahan
      }));

      console.log('Kelurahan Options:', options); // Debug options

      setKelurahanOptions([
        { value: '', label: '-- PILIH KELURAHAN --' },
        ...options
      ]);
    } catch (error) {
      console.error('Error:', error);
      toast.error('Gagal mengambil data kelurahan');
    }
  };

  // Fetch tipe sekolah saat komponen mount
  useEffect(() => {
    const fetchTipeSekolah = async () => {
      setIsLoadingTipeSekolah(true);
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/tipe-sekolah`, {
          headers: getHeaders(),
          credentials: 'include'
        });

        if (!response.ok) {
          throw new Error('Gagal mengambil data tipe sekolah');
        }

        const data = await response.json();

        // Ambil data user dari localStorage untuk mendapatkan id_grup_user
        const userDataString = localStorage.getItem('userData');
        let filteredTipeSekolah = [];

        if (userDataString) {
          const userData = JSON.parse(userDataString);
          const idGrupUser = userData.id_grup_user;

          // Filter berdasarkan grup user
          if (idGrupUser === 5) { // Bidang SD
            // Hanya tampilkan TK dan RA
            filteredTipeSekolah = data.data
              .filter(tipe => ['112', '122'].includes(tipe.id_tipe_sekolah.toString()))
              .map(tipe => ({
                value: tipe.id_tipe_sekolah.toString(),
                label: tipe.slug
              }));
          } else if (idGrupUser === 6) { // Bidang SMP
            // Hanya tampilkan SDN, SDS, MIN, MIS
            filteredTipeSekolah = data.data
              .filter(tipe => ['211', '212', '221', '222'].includes(tipe.id_tipe_sekolah.toString()))
              .map(tipe => ({
                value: tipe.id_tipe_sekolah.toString(),
                label: tipe.slug
              }));
          } else if (idGrupUser === 7) { // Bidang Kemenag
            // Hanya tampilkan RA, MIN, MIS, MTSN, MTSS
            filteredTipeSekolah = data.data
              .filter(tipe => ['122', '221', '222', '321', '322'].includes(tipe.id_tipe_sekolah.toString()))
              .map(tipe => ({
                value: tipe.id_tipe_sekolah.toString(),
                label: tipe.slug
              }));
          } else if (idGrupUser === 1) { // Admin Dinas
            // Admin Dinas tampilkan semua opsi
            filteredTipeSekolah = data.data
              .filter(tipe => ['112', '122', '211', '212', '221', '222', '311', '312', '321', '322'].includes(tipe.id_tipe_sekolah.toString()))
              .map(tipe => ({
                value: tipe.id_tipe_sekolah.toString(),
                label: tipe.slug
              }));
          } else {
            // Untuk user lain, tampilkan semua opsi
            filteredTipeSekolah = data.data
              .filter(tipe => ['112', '122', '211', '212', '221', '222'].includes(tipe.id_tipe_sekolah.toString()))
              .map(tipe => ({
                value: tipe.id_tipe_sekolah.toString(),
                label: tipe.slug
              }));
          }
        } else {
          // Jika tidak ada data user, tampilkan semua opsi
          filteredTipeSekolah = data.data
            .filter(tipe => ['112', '122', '211', '212', '221', '222'].includes(tipe.id_tipe_sekolah.toString()))
            .map(tipe => ({
              value: tipe.id_tipe_sekolah.toString(),
              label: tipe.slug
            }));
        }

        setTipeSekolahOptions(filteredTipeSekolah);
      } catch (error) {
        console.error('Error:', error);
        toast.error('Gagal mengambil data tipe sekolah');
      } finally {
        setIsLoadingTipeSekolah(false);
      }
    };

    fetchTipeSekolah();
  }, []);

  // Fetch sekolah asal berdasarkan tipe
  const fetchSekolahAsal = async (tipeId) => {
    setIsLoadingSekolah(true);
    try {
      // Cek apakah tipeId adalah kode numerik atau string label
      let selectedTipes = [];

      // Jika tipeId sudah berupa kode numerik (dari dropdown yang sudah diubah)
      if (['112', '122', '211', '212', '221', '222'].includes(tipeId)) {
        selectedTipes = [tipeId];
      } else {
        // Untuk kompatibilitas dengan kode lama yang menggunakan label
        const tipeMapping = {
          'TK': ['112'],  // TK
          'RA': ['122'],  // RA
          'SDN': ['211'],  // SDN
          'SDS': ['212'],  // SDS
          'MIN': ['221'],  // MIN
          'MIS': ['222']   // MIS
        };
        selectedTipes = tipeMapping[tipeId] || [];
      }

      console.log('Selected tipe sekolah:', tipeId);
      console.log('Selected kode tipe:', selectedTipes);

      const allSekolah = [];

      // Fetch sekolah untuk setiap tipe
      for (const tipe of selectedTipes) {
        try {
          const response = await fetch(`${import.meta.env.VITE_API_URL}/sekolah/tipe/${tipe}`, {
            headers: getHeaders(),
            credentials: 'include'
          });

          if (!response.ok) {
            throw new Error('Gagal mengambil data sekolah');
          }

          const data = await response.json();
          console.log(`Data sekolah for tipe ${tipe}:`, data);

          // Result adalah array of sekolah
          if (Array.isArray(data)) {
            const validSekolah = data.filter(sekolah =>
              sekolah &&
              typeof sekolah === 'object' &&
              'id_sekolah' in sekolah &&
              'nama' in sekolah
            );
            allSekolah.push(...validSekolah);
          } else if (data.data && Array.isArray(data.data)) {
            // Fallback kalau API return format { data: [] }
            const validSekolah = data.data.filter(sekolah =>
              sekolah &&
              typeof sekolah === 'object' &&
              'id_sekolah' in sekolah &&
              'nama' in sekolah
            );
            allSekolah.push(...validSekolah);
          } else {
            console.error(`Invalid data format for tipe ${tipe}:`, data);
          }
        } catch (error) {
          console.error(`Error processing tipe ${tipe}:`, error);
          // Continue with other tipes even if one fails
          continue;
        }
      }

      console.log('All sekolah data:', allSekolah);

      // Format options untuk select dengan validasi tambahan
      const options = allSekolah
        .filter(sekolah => {
          // Double check validasi data
          const isValid = sekolah &&
            typeof sekolah === 'object' &&
            sekolah.id_sekolah &&
            sekolah.nama;

          if (!isValid) {
            console.warn('Invalid sekolah data:', sekolah);
          }
          return isValid;
        })
        .map(sekolah => ({
          value: String(sekolah.id_sekolah),
          label: sekolah.nama
        }));

      console.log('Formatted options:', options);
      setSekolahOptions(options);

      if (options.length === 0) {
        toast.warning('Tidak ada sekolah untuk tipe yang dipilih');
      }
    } catch (error) {
      console.error('Error in fetchSekolahAsal:', error);
      toast.error('Gagal mengambil data sekolah');
      setSekolahOptions([]);
    } finally {
      setIsLoadingSekolah(false);
    }
  };

  // Fungsi untuk mendapatkan tipe sekolah tujuan berdasarkan sekolah asal
  const getTipeSekolahTujuan = (tipeSekolahAsal) => {
    const mapping = {
      'TK': ['211', '212', '221', '222'], // TK -> SD/MI (Negeri & Swasta)
      'RA': ['211', '212', '221', '222'], // RA -> SD/MI (Negeri & Swasta)
      'SDN': ['311', '312', '321', '322'],  // SD -> SMP/MTs (Negeri & Swasta)
      'SDS': ['311', '312', '321', '322'],  // SDS -> SMP/MTs (Negeri & Swasta)
      'MIN': ['311', '312', '321', '322'],  // MIN -> SMP/MTs (Negeri & Swasta)
      'MIS': ['311', '312', '321', '322']   // MIS -> SMP/MTs (Negeri & Swasta)
    };
    return mapping[tipeSekolahAsal] || [];
  };

  // Effect untuk fetch sekolah tujuan saat tipe sekolah asal berubah
  useEffect(() => {
    const fetchSekolahTujuan = async () => {
      try {
        setIsLoadingSekolahData(true);

        if (!formData.id_tipe_sekolah_asal || !formData.latitude || !formData.longitude) {
          setSortedSekolah([]);
          return;
        }

        const tipeSekolahTujuan = getTipeSekolahTujuan(formData.id_tipe_sekolah_asal);
        const allSekolah = [];

        // Fetch sekolah untuk setiap tipe
        for (const tipe of tipeSekolahTujuan) {
          try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/sekolah/tipe/${tipe}`, {
              headers: getHeaders(),
              credentials: 'include'
            });

            if (!response.ok) {
              console.log(`Skip tipe ${tipe}: response not OK (${response.status})`);
              continue; // Lanjutkan ke tipe berikutnya tanpa memunculkan error
            }

            const result = await response.json();
            if (Array.isArray(result)) {
              allSekolah.push(...result);
            } else if (result.data && Array.isArray(result.data)) {
              allSekolah.push(...result.data);
            }
          } catch (error) {
            console.error(`Error processing tipe ${tipe}:`, error);
            // Continue with other tipes even if one fails
            continue;
          }
        }

        // Simpan data sekolah tanpa menghitung jarak dulu
        const sekolahData = allSekolah
          .filter(sekolah => sekolah.latitude && sekolah.longitude)
          .map(sekolah => ({
            id: sekolah.id_sekolah.toString(),
            nama: sekolah.nama,
            latitude: parseFloat(sekolah.latitude),
            longitude: parseFloat(sekolah.longitude)
          }));

        setSekolahData(sekolahData);

        // Jika sudah ada koordinat, hitung jarak
        if (formData.latitude && formData.longitude) {
          const sekolahWithDistance = sekolahData.map(sekolah => ({
            ...sekolah,
            distance: calculateDistance(
              parseFloat(formData.latitude),
              parseFloat(formData.longitude),
              sekolah.latitude,
              sekolah.longitude
            )
          })).sort((a, b) => a.distance - b.distance);

          setSortedSekolah(sekolahWithDistance);
        } else {
          // Jika tidak ada koordinat, tampilkan tanpa jarak
          setSortedSekolah(sekolahData);
        }

      } catch (error) {
        console.error('Error fetching sekolah tujuan:', error);
        toast.error('Gagal mengambil data sekolah tujuan');
        setSortedSekolah([]);
      } finally {
        setIsLoadingSekolahData(false);
      }
    };

    fetchSekolahTujuan();
  }, [formData.id_tipe_sekolah_asal, formData.latitude, formData.longitude]);

  // Fetch sekolah tujuan berdasarkan tipe
  const fetchSekolahTujuan = async (tipeId) => {
    try {
      setIsLoadingSekolahData(true);
      console.log('Memanggil fetchSekolahTujuan dengan tipeId:', tipeId);

      // Mapping untuk tipe sekolah tujuan
      const tipeSekolahTujuanMapping = {
        'tk': [112, 122],  // TK -> TK/RA (untuk PAUD/TK)
        'ra': [112, 122],  // RA -> TK/RA (untuk PAUD/TK)
        'paud': [112, 122], // PAUD -> TK/RA (untuk PAUD/TK)
        'sd': [311, 312, 321, 322],  // SD -> SMP/MTs (Negeri & Swasta)
        'sdn': [311, 312, 321, 322],  // SDN -> SMP/MTs (Negeri & Swasta)
        'sds': [311, 312, 321, 322],  // SDS -> SMP/MTs (Negeri & Swasta)
        'min': [311, 312, 321, 322],  // MIN -> SMP/MTs (Negeri & Swasta)
        'mis': [311, 312, 321, 322],   // MIS -> SMP/MTs (Negeri & Swasta)
        // Tambahan mapping untuk kode numerik
        '112': [211, 212, 221, 222],  // TK (112) -> SD/MI
        '122': [211, 212, 221, 222],  // RA (122) -> SD/MI
        '211': [311, 312, 321, 322],  // SDN (211) -> SMP/MTs
        '212': [311, 312, 321, 322],  // SDS (212) -> SMP/MTs
        '221': [311, 312, 321, 322],  // MIN (221) -> SMP/MTs
        '222': [311, 312, 321, 322]   // MIS (222) -> SMP/MTs
      };

      let tipesToFetch = [];

      // Jika tipeId tidak valid, coba deteksi dari id_tipe_sekolah_asal
      if (!tipeId && formData.id_tipe_sekolah_asal) {
        // Cek apakah id_tipe_sekolah_asal adalah kode numerik
        if (['112', '122', '211', '212', '221', '222'].includes(formData.id_tipe_sekolah_asal)) {
          tipesToFetch = tipeSekolahTujuanMapping[formData.id_tipe_sekolah_asal] || [];
        } else {
          // Cek slug dari tipe_sekolah_asal
          const tipeSekolahKey = formData.tipe_sekolah?.slug?.toLowerCase() || '';
          tipesToFetch = tipeSekolahTujuanMapping[tipeSekolahKey] || [];

          if (tipesToFetch.length === 0) {
            const id_asal = parseInt(formData.id_tipe_sekolah_asal);
            // TK/RA/PAUD (1xx) -> SD/MI
            if (id_asal >= 100 && id_asal < 200) {
              tipesToFetch = [211, 212, 221, 222];
            }
            // SD/MI (2xx) -> SMP/MTs
            else if (id_asal >= 200 && id_asal < 300) {
              tipesToFetch = [311, 312, 321, 322];
            }
          }
        }
      } else {
        tipesToFetch = tipeSekolahTujuanMapping[tipeId] || [];
      }

      console.log('Tipe sekolah yang akan di-fetch:', tipesToFetch);

      if (tipesToFetch.length === 0) {
        console.log('Tidak ada tipe sekolah yang sesuai');
        setNearbySchools([]);
        setSortedSekolah([]);
        setIsLoadingSekolahData(false);
        return;
      }

      const allSchools = [];

      // Fetch sekolah untuk setiap tipe
      for (const type of tipesToFetch) {
        try {
          console.log(`Fetching sekolah untuk tipe ${type}...`);

          const response = await fetch(`${import.meta.env.VITE_API_URL}/sekolah/tipe/${type}`, {
            headers: getHeaders(),
            credentials: 'include'
          });

          if (!response.ok) {
            console.log(`Skip tipe ${type}: response not OK (${response.status})`);
            continue; // Lanjutkan ke tipe berikutnya tanpa memunculkan error
          }

          const data = await response.json();
          console.log(`Data sekolah untuk tipe ${type}:`, data);
          if (Array.isArray(data)) {
            allSchools.push(...data);
          } else if (data.data && Array.isArray(data.data)) {
            allSchools.push(...data.data);
          }
        } catch (error) {
          console.error(`Error fetching tipe ${type}:`, error);
          // Continue with other tipes even if one fails
          continue;
        }
      }

      console.log('Total sekolah tujuan yang ditemukan:', allSchools.length);

      if (allSchools.length > 0) {
        // Filter sekolah dan urutkan berdasarkan jarak
        const filteredSekolah = allSchools
          .filter(school => school.id_sekolah && school.nama && school.latitude && school.longitude)
          .map(school => ({
            id: school.id_sekolah,
            nama: school.nama,
            type: school.tipe_sekolah?.slug || 'Unknown',
            latitude: parseFloat(school.latitude),
            longitude: parseFloat(school.longitude),
            distance: calculateDistance(
              parseFloat(formData.latitude),
              parseFloat(formData.longitude),
              parseFloat(school.latitude),
              parseFloat(school.longitude)
            )
          }))
          .sort((a, b) => a.distance - b.distance)
          .slice(0, 15); // Ambil 10 sekolah terdekat

        console.log('10 sekolah terdekat:', filteredSekolah);
        setNearbySchools(filteredSekolah);
        setSortedSekolah(filteredSekolah);
      } else {
        setNearbySchools([]);
        setSortedSekolah([]);
        toast.info('Belum ada sekolah tujuan dengan tipe tersebut');
      }
    } catch (error) {
      console.error('Error dalam fetchSekolahTujuan:', error);
      toast.error('Gagal mengambil data sekolah');
      setNearbySchools([]);
      setSortedSekolah([]);
    } finally {
      setIsLoadingSekolahData(false);
    }
  };

  // Fungsi untuk menghitung jarak antara dua titik koordinat
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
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
  };

  // Handler untuk memilih sekolah dari dropdown
  const handleSekolahSelect = (value, label) => {
    handleInputChange({
      target: {
        name: 'id_sekolah_asal',
        value: value
      }
    });
    setSearchSekolah(label);
    setShowSekolahDropdown(false);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.sekolah-dropdown-container')) {
        setShowSekolahDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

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


  // Update search value when sekolah is selected
  useEffect(() => {
    if (formData.id_sekolah_asal) {
      const selectedSekolah = sekolahOptions.find(opt => opt.value === formData.id_sekolah_asal);
      if (selectedSekolah) {
        setSearchSekolah(selectedSekolah.label);
      }
    } else {
      setSearchSekolah('');
    }
  }, [formData.id_sekolah_asal, sekolahOptions]);

  // Handle perubahan tipe sekolah
  const handleTipeSekolahChange = async (e) => {
    const { name, value } = e.target;

    // Reset sekolah asal when tipe sekolah changes
    const newFormData = {
      ...formData,
      [name]: value,
      id_sekolah_asal: ''
    };

    onChange(newFormData);
    setSelectedTipeSekolah(value);

    if (value) {
      await fetchSekolahAsal(value);

      // Panggil fetchSekolahTujuan dengan nilai yang sesuai berdasarkan tipe sekolah yang dipilih
      if (['112', '122'].includes(value)) {
        // Jika TK atau RA, sekolah tujuannya adalah SD/MI
        await fetchSekolahTujuan(value);
      } else if (['211', '212', '221', '222'].includes(value)) {
        // Jika SD atau MI, sekolah tujuannya adalah SMP/MTs
        await fetchSekolahTujuan(value);
      }
    } else {
      setSekolahOptions([]);
    }
  };

  // Fetch data sekolah dari API
  const fetchSekolahData = async () => {
    try {
      setIsLoadingSekolahData(true);
      const response = await fetch(`${import.meta.env.VITE_API_URL}/sekolah`, {
        headers: getHeaders(),
        credentials: 'include'
      });

      if (!response.ok) {
        throw new Error('Gagal mengambil data sekolah');
      }

      const result = await response.json();

      const formattedData = result.data
        .filter(sekolah => sekolah?.latitude && sekolah?.longitude)
        .map(sekolah => ({
          id: String(sekolah.id_sekolah),
          nama: sekolah.nama,
          latitude: Number(sekolah.latitude),
          longitude: Number(sekolah.longitude)
        }));

      setSekolahData(formattedData);
    } catch (error) {
      console.error('Error:', error);
      toast.error('Gagal mengambil data sekolah');
    } finally {
      setIsLoadingSekolahData(false);
    }
  };

  // Effect untuk mengambil data sekolah saat komponen dimount
  useEffect(() => {
    fetchSekolahData();
  }, []);

  // Effect untuk set initial coordinates
  useEffect(() => {
    if (formData.latitude && formData.longitude) {
      const coords = {
        lat: parseFloat(formData.latitude),
        lng: parseFloat(formData.longitude)
      };
      setCoordinates(coords);
      setCenter(coords);
    }
  }, [formData.latitude, formData.longitude]);

  // Effect untuk get nama lokasi dari koordinat
  useEffect(() => {
    const getLocationName = async () => {
      if (coordinates) {
        try {
          const geocoder = new window.google.maps.Geocoder();
          const result = await geocoder.geocode({
            location: coordinates
          });

          if (result.results[0]) {
            setGpsLocationName(result.results[0].formatted_address);
          }
        } catch (error) {
          console.error('Error getting location name:', error);
        }
      }
    };

    getLocationName();
  }, [coordinates]);

  // Effect untuk update formData saat koordinat berubah
  useEffect(() => {
    if (coordinates) {
      onChange({
        ...formData,
        latitude: coordinates.lat.toString(),
        longitude: coordinates.lng.toString()
      });
    }
  }, [coordinates]);

  // Update jarak sekolah saat koordinat berubah
  useEffect(() => {
    if (formData.latitude && formData.longitude && sekolahData.length > 0) {
      const updatedSchools = sekolahData.map(school => ({
        ...school,
        distance: calculateDistance(
          parseFloat(formData.latitude),
          parseFloat(formData.longitude),
          school.latitude,
          school.longitude
        )
      }))
        .sort((a, b) => a.distance - b.distance)
        .slice(0, 15); // Ambil 15 sekolah terdekat

      setNearbySchools(updatedSchools);
    }
  }, [formData.latitude, formData.longitude, sekolahData]);

  // Effect untuk load data provinsi saat komponen mount
  useEffect(() => {
    fetchProvinsi();
  }, []);

  // Effect untuk load data kabupaten saat provinsi berubah
  useEffect(() => {
    if (formData.id_provinsi) {
      fetchKabupaten(formData.id_provinsi);
    }
  }, [formData.id_provinsi]);

  // Effect untuk load data kecamatan saat kabupaten berubah
  useEffect(() => {
    if (formData.id_kabupaten_kota) {
      fetchKecamatan(formData.id_kabupaten_kota);
    }
  }, [formData.id_kabupaten_kota]);

  // Effect untuk load data kelurahan saat kecamatan berubah
  useEffect(() => {
    if (formData.id_kecamatan) {
      fetchKelurahan(formData.id_kecamatan);
    }
  }, [formData.id_kecamatan]);

  // Effect untuk get data pendaftaran saat edit mode
  useEffect(() => {
    const fetchPendaftaranData = async () => {
      if (formData.id_pendaftaran) {
        try {
          const response = await fetch(
            `${import.meta.env.VITE_API_URL}/pendaftaran/${formData.id_pendaftaran}`,
            {
              headers: getHeaders(),
              credentials: 'include'
            }
          );

          if (!response.ok) {
            throw new Error('Gagal mengambil data pendaftaran');
          }

          const result = await response.json();
          const data = result.data;

          console.log('Data pendaftaran:', data);

          // Tentukan tipe sekolah berdasarkan kode
          let tipeSekolah = '';
          const kodeTipe = String(data.id_tipe_sekolah_asal);
          if (['112'].includes(kodeTipe)) {
            tipeSekolah = 'TK';
          } else if (['122'].includes(kodeTipe)) {
            tipeSekolah = 'RA';
          } else if (['211'].includes(kodeTipe)) {
            tipeSekolah = 'SDN';
          } else if (['212'].includes(kodeTipe)) {
            tipeSekolah = 'SDS';
          } else if (['221'].includes(kodeTipe)) {
            tipeSekolah = 'MIN';
          } else if (['222'].includes(kodeTipe)) {
            tipeSekolah = 'MIS';
          }

          // Format data untuk form
          const formattedData = {
            ...formData,
            id_tipe_sekolah_asal: tipeSekolah || '',
            id_sekolah_asal: data.id_sekolah_asal?.toString() || '',
            tahun_lulus: data.tahun_lulus?.toString() || new Date().getFullYear().toString(),
            id_sekolah_tujuan: data.id_sekolah_tujuan?.toString() || '',
            // Tambah data sekolah asal untuk display
            nama_sekolah_asal: data.sekolah_asal_data?.nama || '',
            // Tambah data sekolah tujuan untuk display
            nama_sekolah_tujuan: data.sekolah_tujuan_data?.nama || '',
            // Pastikan koordinat tersedia
            latitude: data.latitude || formData.latitude,
            longitude: data.longitude || formData.longitude,
            // Cek apakah sekolah tidak terdaftar
            isSekolahTidakTerdaftar: !data.id_sekolah_asal || data.sekolah_asal_data?.nama === 'Sekolah Tidak Terdaftar',
            // Set tipe_sekolah_manual jika sekolah tidak terdaftar
            tipe_sekolah_manual: !data.id_sekolah_asal || data.sekolah_asal_data?.nama === 'Sekolah Tidak Terdaftar' ? tipeSekolah : '',
            // Set nama_sekolah_manual jika sekolah tidak terdaftar
            nama_sekolah_manual: (!data.id_sekolah_asal || data.sekolah_asal_data?.nama === 'Sekolah Tidak Terdaftar') && data.sekolah_asal ? data.sekolah_asal : ''
          };

          // Set form data
          onChange(formattedData);

          // Update state checkbox sekolah tidak terdaftar
          setIsSekolahTidakTerdaftar(!data.id_sekolah_asal || data.sekolah_asal_data?.nama === 'Sekolah Tidak Terdaftar');

          // Fetch sekolah asal jika ada tipe sekolah
          if (tipeSekolah) {
            await fetchSekolahAsal(tipeSekolah);

            // Double check setelah data sekolah di-fetch
            if (data.id_sekolah_asal) {
              const newFormData = {
                ...formattedData,
                id_sekolah_asal: data.id_sekolah_asal.toString()
              };
              onChange(newFormData);
            }
          }

          // Fetch sekolah tujuan jika ada tipe sekolah dan koordinat
          if (tipeSekolah && data.latitude && data.longitude) {
            // Mapping untuk tipe sekolah tujuan
            const tipeSekolahTujuanMapping = {
              'TK': 'tk',
              'RA': 'tk',
              'SDN': 'sd',
              'SDS': 'sd',
              'MIN': 'sd',
              'MIS': 'sd'
            };

            const tipeForTujuan = tipeSekolahTujuanMapping[tipeSekolah];
            if (tipeForTujuan) {
              await fetchSekolahTujuan(tipeForTujuan);

              // Pastikan sekolah tujuan terpilih setelah data di-fetch
              if (data.id_sekolah_tujuan) {
                const updatedFormData = {
                  ...formattedData,
                  id_sekolah_tujuan: data.id_sekolah_tujuan.toString()
                };
                onChange(updatedFormData);
              }
            }
          }
        } catch (error) {
          console.error('Error:', error);
          toast.error('Gagal mengambil data pendaftaran');
        }
      }
    };

    fetchPendaftaranData();
  }, [formData.id_pendaftaran]);

  // Effect untuk memuat sekolah tujuan berdasarkan tipe_sekolah_manual saat isSekolahTidakTerdaftar aktif
  useEffect(() => {
    if (isSekolahTidakTerdaftar && formData.tipe_sekolah_manual && formData.latitude && formData.longitude) {
      console.log('Memanggil fetchSekolahTujuan dari useEffect dengan tipe:', formData.tipe_sekolah_manual.toLowerCase());
      // Tentukan tipe untuk sekolah tujuan (TK/RA -> tk, SDN/SDS/MIN/MIS -> sd)
      const tipeForTujuan = ['TK', 'RA'].includes(formData.tipe_sekolah_manual) ? 'tk' : 'sd';
      fetchSekolahTujuan(tipeForTujuan);
    }
  }, [isSekolahTidakTerdaftar, formData.tipe_sekolah_manual, formData.latitude, formData.longitude]);

  // Effect untuk load data sekolah asal saat tipe sekolah berubah
  useEffect(() => {
    if (formData.id_tipe_sekolah_asal && !isSekolahTidakTerdaftar) {
      fetchSekolahAsal(formData.id_tipe_sekolah_asal);
    }
  }, [formData.id_tipe_sekolah_asal, isSekolahTidakTerdaftar]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;

    // Debug data jenis kelamin
    if (name === 'id_jenis_kelamin') {
      console.log('Jenis Kelamin Value:', value);
      console.log('Current formData:', formData);
    }

    let newValue = type === 'checkbox' ? checked : value;

    // Format data sesuai tipe input
    if (name === 'tahun_lulus') {
      newValue = value ? parseInt(value) : '';
    }

    // Update formData
    const newFormData = { ...formData, [name]: newValue };

    // Jika yang diubah adalah tipe sekolah manual dan checkbox sekolah tidak terdaftar aktif
    if (name === 'tipe_sekolah_manual' && isSekolahTidakTerdaftar && newValue && formData.latitude && formData.longitude) {
      console.log('Memanggil fetchSekolahTujuan dari handleInputChange dengan tipe:', newValue.toLowerCase());
      // Tentukan tipe untuk sekolah tujuan (TK/RA -> tk, SDN/SDS/MIN/MIS -> sd)
      const tipeForTujuan = ['TK', 'RA'].includes(newValue) ? 'tk' : 'sd';
      fetchSekolahTujuan(tipeForTujuan);
    }

    // Jika yang diubah adalah id_tipe_sekolah_asal dan bukan sekolah tidak terdaftar
    if (name === 'id_tipe_sekolah_asal' && !isSekolahTidakTerdaftar && newValue && formData.latitude && formData.longitude) {
      console.log('Memanggil fetchSekolahTujuan dari handleInputChange dengan tipe:', newValue.toLowerCase());
      // Tentukan tipe untuk sekolah tujuan (TK/RA -> tk, SDN/SDS/MIN/MIS -> sd)
      const tipeForTujuan = ['TK', 'RA'].includes(newValue) ? 'tk' : 'sd';
      fetchSekolahTujuan(tipeForTujuan);
    }

    if (name === 'pilihan_sekolah') {
      console.log("sekolah pilihan click");
    }

    // Panggil onChange untuk update state di parent component
    onChange(newFormData);
  };

  const handleMapLoad = () => {
    setIsMapLoaded(true);
  };

  const handleMapClick = (e) => {
    const lat = e.latLng.lat();
    const lng = e.latLng.lng();
    setCoordinates({ lat, lng });
  };

  const containerStyle = {
    width: '100%',
    height: '400px'
  };

  const areaOptions = useMemo(() => {
    return coordinates ? {
      strokeColor: '#FF0000',
      strokeOpacity: 0.8,
      strokeWeight: 2,
      fillColor: '#FF0000',
      fillOpacity: 0.1,
      clickable: false,
      draggable: false,
      editable: false,
      visible: true,
      radius: 5000, // 5 km dalam meter
      zIndex: 1
    } : null;
  }, [coordinates]);

  const handleSearchLocation = async () => {
    if (!searchQuery) return;

    try {
      const geocoder = new window.google.maps.Geocoder();
      const response = await geocoder.geocode({ address: searchQuery + ' Blitar' });

      if (response.results && response.results[0]) {
        const { lat, lng } = response.results[0].geometry.location;
        setCoordinates({
          lat: lat(),
          lng: lng()
        });
      }
    } catch (error) {
      console.error('Error searching location:', error);
    }
  };

  const handleGetCurrentLocation = () => {
    setIsLocating(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          setCoordinates({ lat: latitude, lng: longitude });

          try {
            const geocoder = new window.google.maps.Geocoder();
            const result = await geocoder.geocode({
              location: { lat: latitude, lng: longitude }
            });

            if (result.results[0]) {
              setAddress(result.results[0].formatted_address);
            }
          } catch (error) {
            console.error('Error getting address:', error);
          }

          setIsLocating(false);
        },
        (error) => {
          console.error('Error getting location:', error);
          setIsLocating(false);
        }
      );
    }
  };

  const handleCheckboxChange = () => {
    setIsCheckboxChecked(!isCheckboxChecked);
  };

  const handleTelpDoubleClick = () => {
    setIsTelpReadOnly(!isTelpReadOnly);
  };

  const handleJalurPendaftaranChange = (e) => {
    const selectedValue = e.target.value;
    setJalurPendaftaran(selectedValue);
    onChange({
      ...formData,
      jalur_pendaftaran: selectedValue
    });
  };

  // Effect untuk cek user role dan set ID tipe sekolah tujuan berdasarkan jenjang
  useEffect(() => {
    const loadUserRole = () => {
      const userDataString = localStorage.getItem('userData');
      if (userDataString) {
        try {
          const userData = JSON.parse(userDataString);
          const idGrupUser = userData.id_grup_user;

          // Set tipe sekolah tujuan berdasarkan grup user
          if (idGrupUser === 4) { // Admin PAUD/TK
            // Admin PAUD/TK hanya bisa mendaftarkan ke TK/RA/PAUD
            setIdTipeSekolah([112, 122]); // TK, RA

            // Admin PAUD/TK hanya menampilkan jalur Reguler
            setAvailableJalur([{ id: "5", label: "Reguler" }]);

            // Set default jalur pendaftaran ke Reguler
            if (!formData.id_jalur_pendaftaran) {
              handleInputChange({ target: { name: 'id_jalur_pendaftaran', value: '5' } });
            }

            // Sembunyikan sekolah asal dan tahun lulus untuk PAUD/TK
            setShowSekolahAsal(false);

            // Set default nilai untuk sekolah asal dan tahun lulus
            if (!formData.id_tipe_sekolah_asal) {
              // Default tipe sekolah asal untuk PAUD/TK adalah TK
              const newFormData = {
                ...formData,
                id_tipe_sekolah_asal: '112', // Default ke TK
                tahun_lulus: new Date().getFullYear().toString() // Tahun sekarang
              };
              onChange(newFormData);
            }
          } else if (idGrupUser === 5) { // Admin SD
            // Admin SD hanya bisa mendaftarkan ke SD/MI
            setIdTipeSekolah([211, 212, 221, 222]); // SDN, SDS, MIN, MIS

            // Admin SD menampilkan semua jalur
            setAvailableJalur([
              { id: "1", label: "Domisili" },
              { id: "2", label: "Prestasi" },
              { id: "3", label: "Pindahan" },
              { id: "4", label: "Afirmasi" },
              { id: "5", label: "Reguler" }
            ]);

            // Tampilkan sekolah asal dan tahun lulus untuk SD
            setShowSekolahAsal(true);
          } else if (idGrupUser === 6) { // Admin SMP
            // Admin SMP hanya bisa mendaftarkan ke SMP/MTs
            setIdTipeSekolah([311, 312, 321, 322]); // SMPN, SMPS, MTSN, MTSS

            // Admin SMP menampilkan semua jalur
            setAvailableJalur([
              { id: "1", label: "Domisili" },
              { id: "2", label: "Prestasi" },
              { id: "3", label: "Pindahan" },
              { id: "4", label: "Afirmasi" },
              { id: "5", label: "Reguler" }
            ]);

            // Tampilkan sekolah asal dan tahun lulus untuk SMP
            setShowSekolahAsal(true);
          } else if (idGrupUser === 7) { // Bidang Kemenag
            // Bidang Kemenag hanya bisa mendaftarkan ke RA, MIN, MIS, MTSN, MTSS
            setIdTipeSekolah([122, 221, 222, 321, 322]); // RA, MIN, MIS, MTSN, MTSS

            // Bidang Kemenag menampilkan semua jalur
            setAvailableJalur([
              { id: "1", label: "Domisili" },
              { id: "2", label: "Prestasi" },
              { id: "3", label: "Pindahan" },
              { id: "4", label: "Afirmasi" },
              { id: "5", label: "Reguler" }
            ]);

            // Tampilkan sekolah asal dan tahun lulus untuk Bidang Kemenag
            setShowSekolahAsal(true);
          } else {
            // User lain (superadmin) bisa mendaftarkan ke semua jenjang
            setIdTipeSekolah(null);

            // Superadmin menampilkan semua jalur
            setAvailableJalur([
              { id: "1", label: "Domisili" },
              { id: "2", label: "Prestasi" },
              { id: "3", label: "Pindahan" },
              { id: "4", label: "Afirmasi" },
              { id: "5", label: "Reguler" }
            ]);

            // Tampilkan sekolah asal dan tahun lulus untuk superadmin
            setShowSekolahAsal(true);
          }
        } catch (error) {
          console.error('Error parsing user data:', error);
        }
      }
    };

    loadUserRole();
  }, []);

  // Effect untuk mengambil sekolah tujuan ketika koordinat berubah
  useEffect(() => {
    // Hanya jalankan jika koordinat sudah ada
    if (coordinates && coordinates.lat && coordinates.lng) {
      // Jika showSekolahAsal false (PAUD/TK), langsung ambil sekolah tujuan dengan tipe TK/RA
      if (!showSekolahAsal) {
        fetchSekolahTujuanPAUD();
      }
      // Jika showSekolahAsal true (SD/SMP), hanya ambil sekolah jika tipe sekolah sudah dipilih
      else if (formData.id_tipe_sekolah_asal) {
        // Tentukan tipe untuk sekolah tujuan berdasarkan tipe sekolah asal
        const tipeMapping = {
          '112': 'tk', // TK -> tk
          '122': 'tk', // RA -> tk
          '211': 'sd', // SDN -> sd
          '212': 'sd', // SDS -> sd
          '221': 'sd', // MIN -> sd
          '222': 'sd'  // MIS -> sd
        };

        const tipeForTujuan = tipeMapping[formData.id_tipe_sekolah_asal] ||
          (isSekolahTidakTerdaftar && formData.tipe_sekolah_manual ?
            (['TK', 'RA'].includes(formData.tipe_sekolah_manual) ? 'tk' : 'sd') : null);

        if (tipeForTujuan) {
          fetchSekolahTujuan(tipeForTujuan);
        }
      }
      // Jika belum ada tipe sekolah yang dipilih, kosongkan daftar sekolah
      else {
        setSortedSekolah([]);
      }
    }
  }, [coordinates, showSekolahAsal, formData.id_tipe_sekolah_asal, isSekolahTidakTerdaftar, formData.tipe_sekolah_manual]);

  // Fungsi khusus untuk mengambil sekolah TK/RA untuk bidang PAUD/TK
  const fetchSekolahTujuanPAUD = async () => {
    try {
      setIsLoadingSekolahData(true);
      console.log('Memanggil fetchSekolahTujuanPAUD untuk bidang PAUD/TK');

      // Untuk PAUD/TK, kita hanya ambil TK/RA (112, 122)
      const tipesToFetch = [112, 122]; // TK, RA
      const allSekolah = [];

      // Fetch sekolah untuk setiap tipe
      for (const tipe of tipesToFetch) {
        try {
          const response = await fetch(`${import.meta.env.VITE_API_URL}/sekolah/tipe/${tipe}`, {
            headers: getHeaders(),
            credentials: 'include'
          });

          if (!response.ok) {
            console.log(`Skip tipe ${tipe}: response not OK (${response.status})`);
            continue; // Lanjutkan ke tipe berikutnya tanpa memunculkan error
          }

          const result = await response.json();
          if (Array.isArray(result)) {
            allSekolah.push(...result);
          } else if (result.data && Array.isArray(result.data)) {
            allSekolah.push(...result.data);
          }
        } catch (error) {
          console.error(`Error processing tipe ${tipe}:`, error);
          continue;
        }
      }

      // Simpan data sekolah tanpa menghitung jarak dulu
      const sekolahData = allSekolah
        .filter(sekolah => sekolah.latitude && sekolah.longitude)
        .map(sekolah => ({
          id: sekolah.id_sekolah.toString(),
          nama: sekolah.nama,
          latitude: parseFloat(sekolah.latitude),
          longitude: parseFloat(sekolah.longitude)
        }));

      setSekolahData(sekolahData);

      // Jika sudah ada koordinat, hitung jarak
      if (formData.latitude && formData.longitude) {
        const sekolahWithDistance = sekolahData.map(sekolah => {
          const distance = calculateDistance(
            parseFloat(formData.latitude),
            parseFloat(formData.longitude),
            sekolah.latitude,
            sekolah.longitude
          );

          return {
            ...sekolah,
            distance: distance
          };
        }).sort((a, b) => a.distance - b.distance);

        setSortedSekolah(sekolahWithDistance);
      } else {
        // Jika tidak ada koordinat, tampilkan tanpa jarak
        setSortedSekolah(sekolahData);
      }

    } catch (error) {
      console.error('Error fetching sekolah tujuan PAUD/TK:', error);
      toast.error('Gagal mengambil data sekolah tujuan');
      setSortedSekolah([]);
    } finally {
      setIsLoadingSekolahData(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4">
        {formData.id_pendaftaran && (
          <InputField
            label="NIK"
            name="nik"
            value={formData.nik || ''}
            onChange={handleInputChange}
            placeholder="Masukkan NIK"
            required
            readOnly={formData.id_pendaftaran}
            className={formData.id_pendaftaran ? "bg-gray-100" : ""}
          />
        )}
        <InputField
          label="NISN"
          name="nisn"
          value={formData.nisn || ''}
          onChange={handleInputChange}
          placeholder="Masukkan NISN"
          required
        />

        <InputField
          label="Nama Siswa"
          name="nama_siswa"
          value={formData.nama_siswa || ''}
          onChange={handleInputChange}
          placeholder="Masukkan nama siswa"
          required
          readOnly={formData.id_pendaftaran}
          className={formData.id_pendaftaran ? "bg-gray-100" : ""}
        />

        <div className="grid grid-cols-2 gap-4">
          <InputField
            label="Tempat Lahir"
            name="tempat_lahir"
            value={formData.tempat_lahir || ''}
            onChange={handleInputChange}
            placeholder="Masukkan tempat lahir"
            required
            readOnly={formData.id_pendaftaran}
            className={formData.id_pendaftaran ? "bg-gray-100" : ""}
          />
          <InputField
            type="date"
            label="Tanggal Lahir"
            name="tanggal_lahir"
            value={formData.tanggal_lahir || ''}
            onChange={handleInputChange}
            required
            readOnly={formData.id_pendaftaran}
            className={formData.id_pendaftaran ? "bg-gray-100" : ""}
          />
        </div>

        <div className="flex items-center gap-4">
          <div className="flex-1">
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Jenis Kelamin
              </label>
              <div className="flex gap-4">
                <Radio
                  name="id_jenis_kelamin"
                  label="Laki-laki"
                  value="1"
                  checked={formData.id_jenis_kelamin === '1'}
                  onChange={handleInputChange}
                  disabled={formData.id_pendaftaran}
                />
                <Radio
                  name="id_jenis_kelamin"
                  label="Perempuan"
                  value="2"
                  checked={formData.id_jenis_kelamin === '2'}
                  onChange={handleInputChange}
                  disabled={formData.id_pendaftaran}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Data Orang Tua */}
        <div className="grid grid-cols-2 gap-4">
          <InputField
            label="Nama Ayah"
            name="nama_ayah"
            value={formData.nama_ayah || ''}
            onChange={handleInputChange}
            placeholder="Masukkan nama ayah"
            required
            readOnly={formData.id_pendaftaran}
            className={formData.id_pendaftaran ? "bg-gray-100" : ""}
          />
          <InputField
            label="Nama Ibu"
            name="nama_ibu"
            value={formData.nama_ibu || ''}
            onChange={handleInputChange}
            placeholder="Masukkan nama ibu"
            required
            readOnly={formData.id_pendaftaran}
            className={formData.id_pendaftaran ? "bg-gray-100" : ""}
          />
        </div>

        <InputField
          label="Nomor Telepon"
          name="nomor_telepon"
          value={formData.nomor_telepon || ''}
          onChange={handleInputChange}
          placeholder="Masukkan nomor telepon"
          required
          readOnly={!formData.id_pendaftaran ? false : isTelpReadOnly}
          onDoubleClick={formData.id_pendaftaran ? handleTelpDoubleClick : undefined}
          className={!formData.id_pendaftaran ? "" : (isTelpReadOnly ? "bg-gray-100" : "")}
        />
        {formData.id_pendaftaran && (
          <p className="text-sm text-gray-500 -mt-3 ml-1">Klik dua kali untuk mengubah nomor telepon</p>
        )}

        <div className="grid grid-cols-2 gap-4">
          <SelectField
            label="Provinsi"
            name="id_provinsi"
            value={formData.id_provinsi || ''}
            onChange={handleInputChange}
            options={provinsiOptions}
            required
            disabled={formData.id_pendaftaran}
            className={formData.id_pendaftaran ? "bg-gray-100" : ""}
          />

          <SelectField
            label="Kabupaten/Kota"
            name="id_kabupaten_kota"
            value={formData.id_kabupaten_kota || ''}
            onChange={handleInputChange}
            options={kabupatenOptions}
            required
            disabled={formData.id_pendaftaran}
            className={formData.id_pendaftaran ? "bg-gray-100" : ""}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <SelectField
            label="Kecamatan"
            name="id_kecamatan"
            value={formData.id_kecamatan || ''}
            onChange={handleInputChange}
            options={kecamatanOptions}
            required
            disabled={formData.id_pendaftaran}
            className={formData.id_pendaftaran ? "bg-gray-100" : ""}
          />

          <SelectField
            label="Kelurahan"
            name="id_kelurahan"
            value={formData.id_kelurahan || ''}
            onChange={handleInputChange}
            options={kelurahanOptions}
            required
            disabled={formData.id_pendaftaran}
            className={formData.id_pendaftaran ? "bg-gray-100" : ""}
          />
        </div>

        <TextAreaField
          label="Alamat"
          name="alamat"
          value={formData.alamat || ''}
          onChange={handleInputChange}
          placeholder="Masukkan alamat lengkap"
          required
          readOnly={formData.id_pendaftaran}
          className={formData.id_pendaftaran ? "bg-gray-100" : ""}
          rows={4}
        />

        {/* Maps Section */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Lokasi GPS
          </label>
          <div className="flex gap-2 mb-2">
            <div className="flex-1">
              <Input
                type="text"
                value={gpsLocationName || 'Pilih lokasi di peta'}
                readOnly
                className="!border !border-gray-300 bg-gray-100 text-gray-900 shadow-lg shadow-gray-900/5 ring-4 ring-transparent focus:!border-gray-900 focus:!border-t-gray-900 focus:ring-gray-900/10"
                labelProps={{
                  className: "hidden",
                }}
                containerProps={{ className: "min-w-[100px]" }}
              />
            </div>
            <Button
              variant="outlined"
              className="flex items-center gap-2"
              onClick={() => {
                if (coordinates) {
                  setCenter(coordinates);
                }
              }}
            >
              <MdMyLocation className="h-4 w-4" /> Lihat di Peta
            </Button>
          </div>


          {isLoadedState ? (
            <Maps
              center={center}
              coordinates={coordinates}
              address={address}
              mapType={mapType}
              setMapType={setMapType}
              isLocating={isLocating}
              onMapLoad={handleMapLoad}
              handleMapClick={handleMapClick}
              isMapLoaded={isMapLoaded}
              containerStyle={containerStyle}
              areaOptions={areaOptions}
              setCoordinates={setCoordinates}
              setAddress={setAddress}
              readOnly={formData.id_pendaftaran}
              additionalMarkers={nearbySchools.map(school => ({
                id: school.id,
                coordinates: { lat: school.latitude, lng: school.longitude }
              }))}
            />
          ) : (
            <div className="h-[400px] w-full flex items-center justify-center bg-gray-100">
              Loading maps...
            </div>
          )}
        </div>
        <div className="grid grid-cols-2 gap-4">
          <InputField
            label="Latitude"
            name="latitude"
            value={coordinates ? coordinates.lat : ''}
            onChange={() => { }}
            readOnly
          />
          <InputField
            label="Longitude"
            name="longitude"
            value={coordinates ? coordinates.lng : ''}
            onChange={() => { }}
            readOnly
          />
        </div>



        {/* Form Pendaftaran Sekolah */}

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
                    value={formData.sekolah_asal || ''}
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
          {(
            <div className="flex flex-col md:flex-row md:items-start gap-2 md:gap-4">
              <label className="w-full md:w-1/4 text-sm font-medium text-gray-700">
                Pilihan Sekolah
              </label>
              {(formData.id_tipe_sekolah_asal || (isRegularPath && selectedTipeSekolah === 'pra-sekolah')) ? (
                <div className="w-full md:w-3/4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700">Daftar Sekolah Terdekat</span>
                    <span className="text-sm text-gray-500">
                      Sisa pilihan: {3 - sekolahPilihan?.length}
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
                              checked={sekolahPilihan.includes(school.id)}
                              onChange={(e) => handleSekolahChange(school.id)}
                              disabled={!sekolahPilihan.includes(school.id) && sekolahPilihan?.length >= 3}
                              className="form-checkbox mr-3 h-4 w-4 text-blue-500"
                            />
                            <span>{school.nama}</span>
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
      </div>
    </div>
  );
};

export default PendaftarForm;
