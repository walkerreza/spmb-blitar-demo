import React, { useState, useEffect, useCallback } from 'react';
import { Card, Typography, Dialog } from "@material-tailwind/react";
import AdminHeader from '../../../components/common/admin/AdminHeader';
import AdminSidebar from '../../../components/common/admin/AdminSidebar';
import AdminFooter from '../../../components/common/admin/AdminFooter';
import Table from '../../../components/table/TableVariant/Table';
import TableContainer from '../../../components/table/TableVariant/components/TableContainer';
import PerPageSelect from '../../../components/table/TableVariant/components/PerPageSelect';
import { AdminGuard } from '../../../utils/AuthGuard';
import { SaveButton } from '../../../components/element/Button/variant';
import { ToastContainer, toast } from 'react-toastify'; // Import toast
import axios from 'axios';
import moment from 'moment-timezone';
import { FaInfoCircle, FaTimes, FaPlusCircle } from 'react-icons/fa';
import Maps from '../../../components/element/Card/Maps';
import { FaMapMarkerAlt, FaCheckCircle, FaUpload, FaFileAlt } from 'react-icons/fa';

const TerimaPrestasi = () => {
  const [isOpen, setIsOpen] = useState(window.innerWidth >= 768);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [selectedRows, setSelectedRows] = useState(() => {
    const savedSelectedRows = localStorage.getItem('selectedRowsPrestasi');
    return savedSelectedRows ? JSON.parse(savedSelectedRows) : [];
  });
  const [selectedLocation, setSelectedLocation] = useState(() => {
    const saved = localStorage.getItem('selectedMapLocation');
    return saved ? JSON.parse(saved) : null;
  });
  const [verifikasiLoading, setVerifikasiLoading] = useState({});
  const [showVerifikasiModal, setShowVerifikasiModal] = useState(false);
  const [selectedVerifikasiData, setSelectedVerifikasiData] = useState(null);
  const [buktiPendukung, setBuktiPendukung] = useState(null);
  const [lokasiLama, setLokasiLama] = useState(null);
  const [lokasiBaru, setLokasiBaru] = useState(null);
  const [idLokasiBaru, setIdLokasiBaru] = useState(null);
  const [isValid1, setIsValid1] = useState(null);
  const [isValid2, setIsValid2] = useState(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [center, setCenter] = useState({ lat: -8.0952, lng: 112.1722 }); // Koordinat Blitar
  const [mapType, setMapType] = useState('roadmap');
  const [isLocating, setIsLocating] = useState(false);
  const [address, setAddress] = useState('');
  const [showMaps, setShowMaps] = useState(false);
  const userData = JSON.parse(localStorage.getItem('userData') || sessionStorage.getItem('userData'));
  const [data, setData] = useState([]); // Mengubah data dari const menjadi state
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [markers, setMarkers] = useState([]); // State untuk menyimpan semua marker
  const [activeTab, setActiveTab] = useState('akademik');
  const [dokumenData, setDokumenData] = useState({
    pakta_integritas: null,
    sk_panitia: null
  });

  // State untuk status jadwal
  const [jadwalData, setJadwalData] = useState({
    tanggal_mulai: null,
    tanggal_selesai: null
  });

  // State untuk status penerimaan ditutup
  const [penerimaanDitutup, setPenerimaanDitutup] = useState(false);

  // Tambahkan state untuk dialog detail siswa
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

  // Tambahkan state untuk tipe detail yang ditampilkan
  const [detailType, setDetailType] = useState(null);

  // Fungsi untuk mengambil data
  const fetchData = async () => {
    try {
      setLoading(true);
      // Mengambil userData dari localStorage
      if (!userData || !userData.sekolah || !userData.sekolah.id_sekolah) {
        throw new Error('Data sekolah tidak ditemukan');
      }

      // Menggunakan fungsi getApiUrl untuk mendapatkan URL API yang konsisten
      const apiUrl = getApiUrl();
      if (!apiUrl) {
        throw new Error('URL API tidak ditemukan');
      }

      // Menggunakan endpoint data-pendaftar-prestasi yang menampilkan semua data (termasuk yang sudah diterima)
      const response = await fetch(`${apiUrl}/pendaftaran/data-pendaftar-prestasi/${userData.sekolah.id_sekolah}`);
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Error response:', response.status, errorText);
        throw new Error(`Gagal mengambil data: ${response.status} ${response.statusText}`);
      }
      const result = await response.json();

      console.log('Raw data from API:', result.data); // Debug raw data

      // Validasi data dari API
      if (!result.data || !Array.isArray(result.data)) {
        throw new Error('Format data tidak valid');
      }

      // Transform data sesuai dengan format yang dibutuhkan
      const transformedData = result.data.map(item => {

        const lokasiTerAkhir = item.pendaftaran_lokasi_data?.length
          ? item.pendaftaran_lokasi_data.reduce((max, current) =>
            current.id > max.id ? current : max
          )
          : null;
        const idLokasiBaru = lokasiTerAkhir?.id;
        // Gunakan koordinat dari lokasi terbesar jika tersedia, jika tidak pakai dari item
        const latitudeLokasiBaru = lokasiTerAkhir?.latitude !== undefined
          ? parseFloat(lokasiTerAkhir.latitude)
          : 0;

        const longitudeLokasiBaru = lokasiTerAkhir?.longitude !== undefined
          ? parseFloat(lokasiTerAkhir.longitude)
          : 0;

        const lastValidasi1 = lokasiTerAkhir?.validasi_1 !== undefined ? lokasiTerAkhir.validasi_1 : null;
        const lastValidasi2 = lokasiTerAkhir?.validasi_2 !== undefined ? lokasiTerAkhir.validasi_2 : null;

        // Parse koordinat dengan benar, pastikan hasilnya adalah number
        const latitude = item.latitude !== null ? parseFloat(item.latitude) : null;
        const longitude = item.longitude !== null ? parseFloat(item.longitude) : null;

        // Transform data sesuai dengan format yang dibutuhkan
        return {
          id: item.id_pendaftaran, // Gunakan id_pendaftaran sebagai id utama
          id_user: item.id_user, // Tambahkan id_user untuk keperluan fetch data kepemimpinan
          no_pendaftaran: item.no_pendaftaran,
          nama: item.nama_siswa,
          ttl: `${item.tempat_lahir}, ${new Date(item.tanggal_lahir).toLocaleDateString('id-ID')}`,
          jk: item.jenis_kelamin ? item.jenis_kelamin.nama : '-',
          asal_sekolah: item.sekolah_asal_data?.nama || '-',
          alamat: item.alamat || '-',
          // Gunakan data nilai_rapor dari response API
          nilai: item.nilai_rapor ?
            `B.Indo: ${item.nilai_rapor.bhs_indonesia}, MTK: ${item.nilai_rapor.matematika}, IPA: ${item.nilai_rapor.ipa}` :
            'Belum ada nilai',
          // Gunakan status_dokumen dari response API
          dokumen: item.status_dokumen || 'Belum lengkap',
          jarak:
            item.status_pilihan_1 === 1 ? item.jarak_sekolah_tujuan_1 :
              item.status_pilihan_2 === 1 ? item.jarak_sekolah_tujuan_2 :
                item.status_pilihan_3 === 1 ? item.jarak_sekolah_tujuan_3 :
                  0,
          latitude,
          longitude,
          latitudeLokasiBaru,
          longitudeLokasiBaru,
          lastValidasi1,
          lastValidasi2,
          idLokasiBaru,
          dok_kk: item.dok_kk,
          waktu: new Date(item.waktu_daftar).toLocaleString('id-ID'),
          // Tambahkan detail dokumen untuk keperluan tampilan
          detail_dokumen: item.dokumen || {},
          // Tambahkan detail nilai untuk keperluan tampilan
          detail_nilai: item.nilai_rapor || {},
          status: item.is_diterima ? 1 : 0
        };
      });

      // Set markers untuk peta dengan validasi yang lebih ketat
      const validMarkers = transformedData.filter(item => {
        const isValid =
          typeof item.latitude === 'number' &&
          typeof item.longitude === 'number' &&
          !isNaN(item.latitude) &&
          !isNaN(item.longitude) &&
          Math.abs(item.latitude) <= 90 && // Validasi range latitude
          Math.abs(item.longitude) <= 180; // Validasi range longitude

        if (!isValid && (item.latitude !== null || item.longitude !== null)) {
          console.warn('Koordinat tidak valid untuk:', item.nama, { lat: item.latitude, lng: item.longitude });
        }

        return isValid;
      });

      console.log('Marker valid:', validMarkers); // Debug valid markers
      setMarkers(validMarkers);
      setData(transformedData);

      // Mempertahankan checkbox yang dipilih setelah refresh
      // Hanya mempertahankan checkbox untuk item yang masih ada di data baru
      setSelectedRows(prevSelected => prevSelected.filter(id =>
        transformedData.some(item => item.id === id)
      ));

      setError(null);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fungsi untuk mengecek apakah sekolah adalah SD (211, 212)
  const isSDMI = useCallback((value) => {
    if (!value) return false;
    const strValue = String(value);
    return ['211', '212'].includes(strValue);
  }, []);

  // Fungsi untuk mengecek apakah sekolah adalah SMP (311, 312)
  const isSMP = useCallback((value) => {
    if (!value) return false;
    const strValue = String(value);
    return ['311', '312'].includes(strValue);
  }, []);

  // Effect untuk mengambil data jadwal
  useEffect(() => {
    const fetchJadwal = async () => {
      try {
        // Cek jika user adalah SD atau SMP
        const tipeSekolah = userData?.sekolah?.id_tipe_sekolah;

        let jadwalEndpoint = '';
        if (isSDMI(tipeSekolah)) {
          jadwalEndpoint = '23';
        } else if (isSMP(tipeSekolah)) {
          jadwalEndpoint = '16';
        }

        if (jadwalEndpoint) {
          const response = await axios.get(`${getApiUrl()}/jadwal-pendaftaran/jadwal-sistem/${jadwalEndpoint}`);
          const jadwal = response.data.data.jadwal;
          console.log('Data Jadwal:', jadwal);

          setJadwalData({
            tanggal_mulai: jadwal.tanggal_mulai,
            tanggal_selesai: jadwal.tanggal_selesai
          });

          // Cek apakah saat ini di luar rentang waktu pendaftaran
          const currentTime = moment();
          const startTime = moment(jadwal.tanggal_mulai);
          const endTime = moment(jadwal.tanggal_selesai);

          // Menggunakan inclusive true agar batas waktu termasuk dalam rentang
          const isInRange = currentTime.isBetween(startTime, endTime, null, '[]');

          setPenerimaanDitutup(!isInRange);
        }
      } catch (error) {
        console.error('Error mengambil jadwal:', error);
      }
    };

    fetchJadwal();
  }, [userData?.sekolah?.id_tipe_sekolah, isSDMI, isSMP]);

  // Fungsi untuk mendapatkan base URL
  const getBaseUrl = () => {
    // Gunakan VITE_API_URL dari environment variables
    const apiUrl = import.meta.env.VITE_API_URL;
    return apiUrl.replace('/api', ''); // Hapus '/api' dari URL
  };

  // Fungsi untuk mendapatkan API URL
  const getApiUrl = () => {
    return import.meta.env.VITE_API_URL;
  };

  // Fungsi untuk menolak pendaftaran siswa
  const handleReject = async (id) => {
    try {
      if (!window.confirm('Apakah Anda yakin ingin menolak pendaftaran ini?')) {
        return;
      }

      setLoading(true);

      // Temukan data siswa yang akan ditolak
      const studentData = data.find(item => item.id === id);
      if (!studentData) {
        toast.error('Data siswa tidak ditemukan', {
          style: {
            padding: '16px',
            color: '#000',
            fontWeight: '500'
          },
        });
        return;
      }

      // Kirim request ke API untuk menolak pendaftaran
      const response = await axios.put(
        `${getApiUrl()}/pendaftaran/${id}/konfirmasi/ditolak`,
        {
          status: 0, // 0 untuk nonaktif/ditolak
          pilihan: 1 // Pilihan 1 (karena ini di sekolah pilihan pertama)
        },
        {
          headers: {
            'Authorization': `Bearer ${userData.token}`
          }
        }
      );

      if (response.data.success) {
        toast.success('Pendaftaran berhasil ditolak', {
          style: {
            padding: '16px',
            color: '#000',
            fontWeight: '500'
          },
        });

        // Hapus dari daftar yang dipilih
        setSelectedRows(prev => prev.filter(rowId => rowId !== id));

        // Refresh data
        fetchData();
      } else {
        toast.error('Gagal menolak pendaftaran', {
          style: {
            padding: '16px',
            color: '#000',
            fontWeight: '500'
          },
        });
      }
    } catch (error) {
      console.error('Error menolak pendaftaran:', error);
      toast.error(`Gagal menolak pendaftaran: ${error.message}`, {
        style: {
          padding: '16px',
          color: '#000',
          fontWeight: '500'
        },
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedLocation) {
      localStorage.setItem('selectedMapLocation', JSON.stringify(selectedLocation));
    }
  }, [selectedLocation]);

  const clearSelectedLocation = () => {
    localStorage.removeItem('selectedMapLocation');
    setSelectedLocation(null);
  };

  // Panggil fetchData saat komponen dimount
  useEffect(() => {
    fetchData();
  }, []);

  // Effect untuk resize window
  useEffect(() => {
    const handleResize = () => {
      setIsOpen(window.innerWidth >= 768);
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Handler untuk checkbox
  const handleCheckboxChange = (id) => {
    // Cari item dengan id yang sesuai
    const item = data.find(item => item.id === id);

    // Jika item sudah diterima (status = 1), jangan izinkan untuk dicentang
    // if (item && item.status === 1) {
    //   return; // Tidak melakukan apa-apa jika siswa sudah diterima
    // }

    setSelectedRows(prev => {
      if (prev.includes(id)) {
        return prev.filter(rowId => rowId !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  // Handler untuk select all checkbox
  const handleSelectAll = () => {
    // Hanya pilih siswa yang belum diterima (status = 0)
    const pendaftarBelumDiterima = data.filter(item => item.status === 0).map(item => item.id);

    // Cek apakah semua siswa yang belum diterima sudah dipilih
    const allBelumDiterimaSelected = pendaftarBelumDiterima.every(id => selectedRows.includes(id));

    if (allBelumDiterimaSelected) {
      // Jika semua sudah dipilih, hapus semua pilihan
      setSelectedRows(prev => prev.filter(id => {
        // Pertahankan siswa yang sudah diterima dalam pilihan
        const item = data.find(item => item.id === id);
        return item && item.status === 1;
      }));
    } else {
      // Jika belum semua dipilih, pilih semua siswa yang belum diterima
      // dan pertahankan siswa yang sudah diterima dalam pilihan
      const newSelectedRows = [...selectedRows];

      pendaftarBelumDiterima.forEach(id => {
        if (!newSelectedRows.includes(id)) {
          newSelectedRows.push(id);
        }
      });

      setSelectedRows(newSelectedRows);
    }
  };

  // Effect untuk menyimpan selectedRows ke localStorage saat berubah
  useEffect(() => {
    localStorage.setItem('selectedRowsPrestasi', JSON.stringify(selectedRows));
  }, [selectedRows]);

  // Fungsi untuk mengkonfirmasi pendaftaran yang dipilih
  const handleConfirmSelectedRows = async () => {
    try {
      setLoading(true);

      // Validasi jika tidak ada yang dipilih
      if (selectedRows.length === 0) {
        toast.error('Gagal menerima siswa: Pilih siswa yang akan diterima terlebih dahulu', {
          style: {
            padding: '16px',
            color: '#000',
            fontWeight: '500'
          },
        });
        return;
      }

      // Filter hanya siswa yang belum diterima (status = 0)
      const siswaYangBelumDiterima = selectedRows.filter(id => {
        const item = data.find(item => item.id === id);
        return item && item.status === 0;
      });

      // Jika tidak ada siswa yang belum diterima, tampilkan pesan
      if (siswaYangBelumDiterima.length === 0) {
        toast.info('Semua siswa yang dipilih sudah diterima', {
          style: {
            padding: '16px',
            color: '#000',
            fontWeight: '500'
          },
        });
        setLoading(false);
        return;
      }

      // Konfirmasi ke pengguna
      if (!window.confirm(`Apakah Anda yakin akan menerima ${siswaYangBelumDiterima.length} siswa yang dipilih?`)) {
        setLoading(false);
        return;
      }

      // Proses setiap siswa yang dipilih dan belum diterima
      const promises = siswaYangBelumDiterima.map(async (row) => {
        try {
          console.log('Mengirim konfirmasi untuk siswa:', row); // Debug
          const apiUrl = getApiUrl();
          const response = await fetch(`${apiUrl}/pendaftaran/${row}/konfirmasi`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json'
            }
          });

          if (!response.ok) {
            const errorText = await response.text();
            console.error(`Error konfirmasi untuk siswa ${row}:`, response.status, errorText);
            throw new Error(`Gagal mengkonfirmasi siswa ${row}: ${response.status} ${response.statusText}`);
          }

          return await response.json();
        } catch (error) {
          console.error(`Error konfirmasi untuk siswa ${row}:`, error);
          throw error;
        }
      });

      // Tunggu semua proses selesai
      const results = await Promise.allSettled(promises);

      // Hitung berapa yang berhasil dan gagal
      const fulfilled = results.filter(r => r.status === 'fulfilled').length;
      const rejected = results.filter(r => r.status === 'rejected').length;

      // Tampilkan pesan hasil
      if (rejected === 0) {
        toast.success(`Berhasil menerima ${fulfilled} siswa`, {
          style: {
            padding: '16px',
            color: '#000',
            fontWeight: '500'
          },
        });
      } else if (fulfilled === 0) {
        toast.error(`Gagal menerima semua siswa`, {
          style: {
            padding: '16px',
            color: '#000',
            fontWeight: '500'
          },
        });
      } else {
        toast.warning(`Berhasil menerima ${fulfilled} siswa, gagal menerima ${rejected} siswa`, {
          style: {
            padding: '16px',
            color: '#000',
            fontWeight: '500'
          },
        });
      }

      // Refresh data
      fetchData();
    } catch (error) {
      console.error('Error konfirmasi:', error);
      toast.error(`Error: ${error.message}`, {
        style: {
          padding: '16px',
          color: '#000',
          fontWeight: '500'
        },
      });
    } finally {
      setLoading(false);
    }
  };

  // Fungsi untuk menangani upload bukti pendukung
  const handleUploadBukti = (e) => {
    const file = e.target.files[0];
    if (file) {
      setBuktiPendukung(file);
    }
  };

  // Fungsi untuk menangani klik konfirmasi penerimaan
  const handleKonfirmasiPenerimaan = async () => {
    try {
      setLoading(true);

      // Validasi jika tidak ada yang dipilih
      // if (selectedRows.length === 0) {
      //   toast.error('Gagal menerima siswa: Pilih siswa yang akan diterima terlebih dahulu', {
      //     style: {
      //       padding: '16px',
      //       color: '#000',
      //       fontWeight: '500'
      //     },
      //   });
      //   return;
      // }

      // Filter hanya siswa yang belum diterima (status = 0)
      const siswaYangBelumDiterima = selectedRows.filter(id => {
        const item = data.find(item => item.id === id);
        return item && item.status === 0;
      });

      const siswaYangTidakDiterima = data
        .filter(item => !selectedRows.includes(item.id) && item.status === 0)
        .map(item => item.id);


      const siswaYangBatalDiterima = data.filter(item => !selectedRows.includes(item.id) && item.status === 1)
        .map(item => item.id);
      const semuaSiswaDitolak = [...siswaYangBatalDiterima, ...siswaYangTidakDiterima];


      // Jika tidak ada siswa yang belum diterima, tampilkan pesan
      // if (siswaYangBelumDiterima.length === 0) {
      //   toast.info('Semua siswa yang dipilih sudah diterima', {
      //     style: {
      //       padding: '16px',
      //       color: '#000',
      //       fontWeight: '500'
      //     },
      //   });
      //   setLoading(false);
      //   return;
      // }

      // Konfirmasi ke pengguna
      if (!window.confirm(`Apakah Anda yakin akan menerima ${siswaYangBelumDiterima.length} siswa yang dipilih dan menolak ${semuaSiswaDitolak.length} siswa ?`)) {
        setLoading(false);
        return;
      }

      // Proses setiap siswa yang dipilih dan belum diterima
      const promises = siswaYangBelumDiterima.map(async (row) => {
        try {
          console.log('Mengirim konfirmasi untuk siswa:', row); // Debug
          const apiUrl = getApiUrl();
          const response = await fetch(`${apiUrl}/pendaftaran/${row}/konfirmasi`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json'
            }
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Gagal mengkonfirmasi penerimaan');
          }

          return await response.json();
        } catch (error) {
          console.error(`Error saat mengkonfirmasi siswa ${row}:`, error);
          throw error;
        }
      });

      const konfirmasiPenolakanPromises = semuaSiswaDitolak.map(async (row) => {
        try {
          console.log('Mengirim konfirmasi untuk siswa yang ditolak:', row); // Debug
          const apiUrl = getApiUrl();
          const response = await fetch(`${apiUrl}/pendaftaran/${row}/konfirmasi/ditolak`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json'
            }
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Gagal mengkonfirmasi penerimaan');
          }

          return await response.json();
        } catch (error) {
          console.error(`Error saat mengkonfirmasi siswa ${row}:`, error);
          throw error;
        }
      });

      // Tunggu semua proses selesai
      const results = await Promise.all(promises);

      // Tampilkan pesan sukses
      toast.success(`Berhasil menerima ${siswaYangBelumDiterima.length}, menolak ${semuaSiswaDitolak.length} siswa yang dipilih`, {
        style: {
          padding: '16px',
          color: '#000',
          fontWeight: '500'
        },
      });

      // Update status siswa yang diterima di data lokal tanpa menghilangkan dari tabel
      setData(prevData => prevData.map(item => {
        if (siswaYangBelumDiterima.includes(item.id)) {
          return { ...item, status: 1 };
        }
        return item;
      }));

      // Tidak perlu reset pilihan agar checkbox tetap tercentang
      // setSelectedRows([]);
    } catch (error) {
      console.error('Error saat konfirmasi penerimaan:', error);
      toast.error('Gagal menerima siswa: ' + error.message, {
        style: {
          padding: '16px',
          color: '#000',
          fontWeight: '500'
        },
      });
    } finally {
      setLoading(false);
    }
  };

  // Fungsi untuk menangani verifikasi lokasi dari modal
  const handleSubmitVerifikasi = async () => {
    if (!selectedVerifikasiData) return;

    const id = selectedVerifikasiData.id;

    try {
      setVerifikasiLoading(prev => ({ ...prev, [id]: true }));

      // Validasi bukti pendukung
      if (!buktiPendukung) {
        toast.error('Silakan upload bukti pendukung terlebih dahulu', {
          style: {
            padding: '16px',
            color: '#000',
            fontWeight: '500'
          },
        });
        return;
      }

      // // Siapkan form data untuk upload file
      // const formData = new FormData();
      // formData.append("id_lokasi_baru", idLokasiBaru);
      // formData.append('bukti_pendukung', buktiPendukung);
      // formData.append('latitude_baru', lokasiBaru.latitude);
      // formData.append('longitude_baru', lokasiBaru.longitude);
      // formData.append('is_verified', true);

      // // Panggil API untuk verifikasi lokasi
      // const apiUrl = getApiUrl();
      // const response = await fetch(`${apiUrl}/pendaftaran/${id}/verifikasi-lokasi`, {
      //   method: 'PUT',
      //   body: formData
      // });

      const verifikasiData = {
        id_lokasi_baru: idLokasiBaru,
        bukti_pendukung: buktiPendukung,
        latitude_baru: lokasiBaru.latitude,
        longitude_baru: lokasiBaru.longitude,
        is_verified: true,
      };

      console.log('Mengirim data verifikasi:', verifikasiData);
      const apiUrl = getApiUrl();
      const response = await axios.put(`${apiUrl}/pendaftaran/${id}/verifikasi-lokasi`, verifikasiData);


      if (!response.data.success) {
        const errorData = await response.data;
        throw new Error(errorData.message || 'Gagal memverifikasi lokasi');
      }

      const result = await response.data;

      // Tampilkan pesan sukses
      toast.success(`Berhasil memverifikasi lokasi untuk ${selectedVerifikasiData.nama}`, {
        style: {
          padding: '16px',
          color: '#000',
          fontWeight: '500'
        },
      });

      // Tutup modal dan reset state
      setShowVerifikasiModal(false);
      // setBuktiPendukung(null);
      setSelectedVerifikasiData(null);

      // Refresh data
      fetchData();
    } catch (error) {
      console.error('Error saat verifikasi lokasi:', error);
      toast.error(`Gagal memverifikasi lokasi: ${error.message}`, {
        style: {
          padding: '16px',
          color: '#000',
          fontWeight: '500'
        },
      });
    } finally {
      setVerifikasiLoading(prev => ({ ...prev, [id]: false }));
    }
  };
  // Fungsi untuk menangani perubahan lokasi baru
  const handleMapClickBaru = (e) => {
    const lat = e.latLng.lat();
    const lng = e.latLng.lng();
    setLokasiBaru({
      latitude: lat,
      longitude: lng
    });
  };

  // Fungsi untuk menangani verifikasi lokasi (versi lama - untuk kompatibilitas)
  const handleVerifikasi = async (id) => {
    try {
      setVerifikasiLoading(prev => ({ ...prev, [id]: true }));

      // Cari data siswa dari state
      const siswa = data.find(item => item.id === id);
      if (!siswa) {
        toast.error('Data siswa tidak ditemukan', {
          style: {
            padding: '16px',
            color: '#000',
            fontWeight: '500'
          },
        });
        return;
      }

      // Validasi koordinat
      if (!siswa.latitude || !siswa.longitude) {
        toast.error('Siswa belum memiliki data lokasi untuk diverifikasi', {
          style: {
            padding: '16px',
            color: '#000',
            fontWeight: '500'
          },
        });
        return;
      }

      // Konfirmasi ke pengguna
      if (!window.confirm(`Apakah Anda yakin akan memverifikasi lokasi untuk siswa ${siswa.nama}?`)) {
        return;
      }

      // Panggil API untuk verifikasi lokasi
      const apiUrl = getApiUrl();
      const response = await fetch(`${apiUrl}/pendaftaran/${id}/verifikasi-lokasi`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          is_verified: true
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Gagal memverifikasi lokasi');
      }

      const result = await response.json();

      // Tampilkan pesan sukses
      toast.success(`Berhasil memverifikasi lokasi untuk ${siswa.nama}`, {
        style: {
          padding: '16px',
          color: '#000',
          fontWeight: '500'
        },
      });

      // Refresh data
      fetchData();
    } catch (error) {
      console.error('Error saat verifikasi lokasi:', error);
      toast.error(`Gagal memverifikasi lokasi: ${error.message}`, {
        style: {
          padding: '16px',
          color: '#000',
          fontWeight: '500'
        },
      });
    } finally {
      setVerifikasiLoading(prev => ({ ...prev, [id]: false }));
    }
  };

  // Fungsi untuk menangani klik detail
  const handleDetailClick = (row, event) => {
    event.stopPropagation(); // Hentikan event bubbling
    console.log('Data siswa:', row);
    setSelectedStudent(row);
    setShowDetailDialog(true);
  };

  // Fungsi untuk menangani klik pada kolom
  const handleColumnClick = (type, student) => {
    setDetailType(type); // Set tipe detail yang akan ditampilkan

    // Tambahkan id_user ke objek student untuk keperluan fetch data kepemimpinan
    if (student && student.id) {
      // Cari data lengkap dari array data
      const fullStudentData = data.find(item => item.id === student.id) || student;
      setSelectedStudent({
        ...student,
        id_user: fullStudentData.id_user
      });
    } else {
      setSelectedStudent(student);
    }

    setShowDetailDialog(true);
  };

  // Komponen untuk menampilkan detail nilai
  const NilaiDetail = ({ nilai }) => {
    // State untuk tab aktif di dalam modal
    const [activeModalTab, setActiveModalTab] = useState('akademik');
    const [matpelData, setMatpelData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [kepemimpinanData, setKepemimpinanData] = useState(null);
    const [kepemimpinanLoading, setKepemimpinanLoading] = useState(false);

    // Tab untuk modal
    const modalTabs = [
      { id: 'akademik', label: 'Nilai Akademik' },
      { id: 'nonakademik', label: 'Nilai Non Akademik' },
      { id: 'kepemimpinan', label: 'Nilai Kepemimpinan' },
      { id: 'penambahan', label: 'Nilai Prestasi Tambahan' },
    ];

    // Fungsi untuk menghitung rata-rata nilai
    const calculateAverage = (matpelId) => {
      if (!nilai || !nilai.nilai_detail) return '0.00';

      const nilaiR1 = nilai.nilai_detail[`nilai_r1_${matpelId}`] || 0;
      const nilaiR2 = nilai.nilai_detail[`nilai_r2_${matpelId}`] || 0;
      const nilaiR3 = nilai.nilai_detail[`nilai_r3_${matpelId}`] || 0;
      const nilaiR4 = nilai.nilai_detail[`nilai_r4_${matpelId}`] || 0;
      const nilaiR5 = nilai.nilai_detail[`nilai_r5_${matpelId}`] || 0;

      const total = parseFloat(nilaiR1) + parseFloat(nilaiR2) + parseFloat(nilaiR3) + parseFloat(nilaiR4) + parseFloat(nilaiR5);
      return (total / 5).toFixed(2);
    };

    const calculateTotalForColumn = (column) => {
      if (!nilai || !nilai.nilai_detail || !matpelData.length) return '0.00';

      let total = 0;
      matpelData.forEach((matpel) => {
        const nilaiValue = nilai.nilai_detail[`nilai_${column}_${matpel.id_matpel}`] || 0;
        total += parseFloat(nilaiValue);
      });
      return total.toFixed(2);
    };

    const calculateTotalAverage = () => {
      if (!matpelData.length) return 'NaN';

      let total = 0;
      matpelData.forEach((matpel) => {
        total += parseFloat(calculateAverage(matpel.id_matpel));
      });
      return (total / matpelData.length).toFixed(2);
    };

    // Ambil data mata pelajaran dari database
    useEffect(() => {
      const fetchMatpelData = async () => {
        try {
          setLoading(true);
          // Tentukan id_tipe_matpel berdasarkan id_tipe_sekolah_asal
          let idTipeMatpel = 1; // Default untuk tipe SD/MI

          if (nilai && nilai.id_tipe_sekolah_asal) {
            if (nilai.id_tipe_sekolah_asal === 221 || nilai.id_tipe_sekolah_asal === 222) {
              idTipeMatpel = 2; // Untuk tipe SMP/MTs
            }
          }

          // Ambil data mata pelajaran berdasarkan id_tipe_matpel
          const matpelResponse = await axios.get(`${import.meta.env.VITE_API_URL}/matpel/${idTipeMatpel}`);

          if (matpelResponse.data && matpelResponse.data.data) {
            setMatpelData(matpelResponse.data.data);
          }
        } catch (error) {
          console.error('Error fetching matpel data:', error);
        } finally {
          setLoading(false);
        }
      };

      fetchMatpelData();
    }, [nilai]);

    // Ambil data kepemimpinan dari database
    useEffect(() => {
      const fetchKepemimpinanData = async () => {
        if (activeModalTab !== 'kepemimpinan' || !nilai || !nilai.id_user) return;

        try {
          setKepemimpinanLoading(true);
          const response = await axios.get(`${import.meta.env.VITE_API_URL}/pendaftaran/user/${nilai.id_user}`);

          if (response.data && response.data.success && response.data.data) {
            setKepemimpinanData(response.data.data);
          } else {
            console.error('Gagal mengambil data kepemimpinan');
          }
        } catch (error) {
          console.error('Error fetching kepemimpinan data:', error);
        } finally {
          setKepemimpinanLoading(false);
        }
      };

      fetchKepemimpinanData();
    }, [activeModalTab, nilai]);

    // Fungsi untuk mengunduh file kepemimpinan
    const handleDownloadKepemimpinan = async () => {
      if (!kepemimpinanData || !kepemimpinanData.dok_nilai_kepemimpinan) {
        toast.error('Tidak ada file kepemimpinan untuk diunduh');
        return;
      }

      // Periksa apakah ada data dokumen
      if (!dokumenData) {
        console.error('Data dokumen tidak tersedia');
        toast.error('Data dokumen tidak tersedia');
        return;
      }

      // Ambil ID dokumen berdasarkan tipe
      const dokumenId = dokumenData.id_data_dokumen;

      if (!dokumenId) {
        console.error(`Dokumen ID tidak ditemukan untuk ${type}`);
        toast.error(`Dokumen ${type === 'pakta_integritas' ? 'Pakta Integritas' : 'SK Panitia'} belum diupload`);
        return;
      }

      // Mapping tipe dokumen ke nama kolom di database
      const columnMapping = {
        'pakta_integritas': 'dok_pakta_integritas',
        'sk_panitia': 'dok_sk_panitia'
      };

      // Nama kolom di database
      const columnName = columnMapping[type];

      console.log(`Memeriksa kolom ${columnName} di data dokumen:`, dokumenData);

      try {
        // Gunakan ID pendaftaran dan tipe dokumen untuk download
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/pendaftaran/download-file/${dokumenId}/nilai_kepemimpinan`,
          { responseType: 'blob' }
        );

        // Ekstrak nama file dari path lengkap jika ada
        const filename = kepemimpinanData.dok_nilai_kepemimpinan.split('/').pop() || 'nilai_kepemimpinan.pdf';

        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', filename);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
      } catch (error) {
        console.error('Error downloading file:', error);
        toast.error('Gagal mengunduh file');
      }
    };

    // Render konten berdasarkan tab aktif
    const renderTabContent = () => {
      switch (activeModalTab) {
        case 'akademik':
          return (
            <div className="p-4">
              <div className="overflow-x-auto">
                <table className="min-w-full border-collapse border border-gray-200">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-500">No.</th>
                      <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-500">Mata Pelajaran</th>
                      <th className="border border-gray-200 px-4 py-2 text-center text-sm font-medium text-gray-500">Kelas IV Semester I</th>
                      <th className="border border-gray-200 px-4 py-2 text-center text-sm font-medium text-gray-500">Kelas IV Semester II</th>
                      <th className="border border-gray-200 px-4 py-2 text-center text-sm font-medium text-gray-500">Kelas V Semester I</th>
                      <th className="border border-gray-200 px-4 py-2 text-center text-sm font-medium text-gray-500">Kelas V Semester II</th>
                      <th className="border border-gray-200 px-4 py-2 text-center text-sm font-medium text-gray-500">Kelas VI Semester I</th>
                      <th className="border border-gray-200 px-4 py-2 text-center text-sm font-medium text-gray-500">Skor</th>
                    </tr>
                    <tr className="bg-gray-100 text-xs">
                      <th className="border border-gray-200 px-4 py-1"></th>
                      <th className="border border-gray-200 px-4 py-1"></th>
                      <th className="border border-gray-200 px-4 py-1 text-center">R1</th>
                      <th className="border border-gray-200 px-4 py-1 text-center">R2</th>
                      <th className="border border-gray-200 px-4 py-1 text-center">R3</th>
                      <th className="border border-gray-200 px-4 py-1 text-center">R4</th>
                      <th className="border border-gray-200 px-4 py-1 text-center">R5</th>
                      <th className="border border-gray-200 px-4 py-1 text-center">(R1+R2+R3+R4+R5)/5</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan="8" className="border border-gray-200 px-4 py-2 text-center">
                          <div className="flex justify-center items-center py-4">
                            <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-blue-500"></div>
                          </div>
                        </td>
                      </tr>
                    ) : matpelData.length > 0 ? (
                      matpelData.map((matpel, index) => (
                        <tr key={matpel.id_matpel}>
                          <td className="border border-gray-200 px-4 py-2 text-center">{index + 1}</td>
                          <td className="border border-gray-200 px-4 py-2">{matpel.nama_matpel}</td>
                          <td className="border border-gray-200 px-4 py-2 text-center">
                            {nilai?.nilai_detail?.[`nilai_r1_${matpel.id_matpel}`] || '0.00'}
                          </td>
                          <td className="border border-gray-200 px-4 py-2 text-center">
                            {nilai?.nilai_detail?.[`nilai_r2_${matpel.id_matpel}`] || '0.00'}
                          </td>
                          <td className="border border-gray-200 px-4 py-2 text-center">
                            {nilai?.nilai_detail?.[`nilai_r3_${matpel.id_matpel}`] || '0.00'}
                          </td>
                          <td className="border border-gray-200 px-4 py-2 text-center">
                            {nilai?.nilai_detail?.[`nilai_r4_${matpel.id_matpel}`] || '0.00'}
                          </td>
                          <td className="border border-gray-200 px-4 py-2 text-center">
                            {nilai?.nilai_detail?.[`nilai_r5_${matpel.id_matpel}`] || '0.00'}
                          </td>
                          <td className="border border-gray-200 px-4 py-2 text-center font-semibold">
                            {calculateAverage(matpel.id_matpel)}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="8" className="border border-gray-200 px-4 py-4 text-center text-sm text-gray-500">
                          Belum ada data mata pelajaran
                        </td>
                      </tr>
                    )}
                    <tr className="bg-gray-50 font-medium">
                      <td colSpan="2" className="border border-gray-200 px-4 py-2 text-sm">Total Nilai / Skor</td>
                      <td className="border border-gray-200 px-4 py-2 text-center text-sm">{calculateTotalForColumn('r1')}</td>
                      <td className="border border-gray-200 px-4 py-2 text-center text-sm">{calculateTotalForColumn('r2')}</td>
                      <td className="border border-gray-200 px-4 py-2 text-center text-sm">{calculateTotalForColumn('r3')}</td>
                      <td className="border border-gray-200 px-4 py-2 text-center text-sm">{calculateTotalForColumn('r4')}</td>
                      <td className="border border-gray-200 px-4 py-2 text-center text-sm">{calculateTotalForColumn('r5')}</td>
                      <td className="border border-gray-200 px-4 py-2 text-center text-sm font-medium">{calculateTotalAverage()}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          );
        case 'kepemimpinan':
          return (
            <div className="p-4">
              {kepemimpinanLoading ? (
                <div className="flex justify-center items-center h-64">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                </div>
              ) : (
                <>
                  <div className="mb-4">
                    <h3 className="text-lg font-semibold mb-2">Deskripsi Kepemimpinan</h3>
                    <div className="border border-gray-300 rounded-lg overflow-hidden">
                      <div className="bg-gray-50 p-2 border-b flex items-center space-x-2">
                        <span className="font-bold p-1">B</span>
                        <span className="italic p-1">I</span>
                        <span className="underline p-1">U</span>
                        <span className="mx-1">|</span>
                        <span className="p-1">•</span>
                        <span className="p-1">1.</span>
                        <span className="p-1">[]</span>
                      </div>
                      <div className="p-4 min-h-[300px] bg-white">
                        {kepemimpinanData?.keterangan_nilai_kepemimpinan ? (
                          <div
                            className="prose max-w-none h-full overflow-auto"
                            dangerouslySetInnerHTML={{ __html: kepemimpinanData.keterangan_nilai_kepemimpinan }}
                          />
                        ) : (
                          <div className="text-gray-500 italic h-full flex items-center justify-center">
                            Belum ada deskripsi kepemimpinan
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-6">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-lg font-semibold">File Pendukung</h3>
                      <span className="text-sm text-gray-500">Format file: PDF, DOC, DOCX, JPG, JPEG, PNG</span>
                    </div>

                    {kepemimpinanData?.dok_nilai_kepemimpinan ? (
                      <div className="flex items-center justify-between p-3 border rounded-lg bg-gray-50">
                        <div className="flex items-center">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          <span className="text-sm truncate max-w-md">{kepemimpinanData.dok_nilai_kepemimpinan}</span>
                        </div>
                        <button
                          onClick={handleDownloadKepemimpinan}
                          className="text-blue-500 hover:text-blue-700 text-sm flex items-center"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                          </svg>
                          Download
                        </button>
                      </div>
                    ) : (
                      <div className="p-4 border rounded-lg bg-gray-50 text-gray-500 italic text-center">
                        Belum ada file pendukung
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          );

        case 'penambahan':
          return (
            <NilaiTambahan nilai={nilai} />
          );
        default:
          return null;
      }
    };

    return (
      <div>
        {/* Tab Navigation */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex">
            {modalTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveModalTab(tab.id)}
                className={`py-2 px-4 text-sm font-medium ${activeModalTab === tab.id
                  ? 'border-b-2 border-blue-500 text-blue-600'
                  : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        {renderTabContent()}
      </div>
    );
  };

  // Komponen untuk menampilkan nilai tambahan
  const NilaiTambahan = ({ nilai }) => {
    const [prestasiTambahanData, setPrestasiTambahanData] = useState(null);
    const [prestasiTambahanLoading, setPrestasiTambahanLoading] = useState(false);

    // Ambil data prestasi tambahan dari database
    useEffect(() => {
      const fetchPrestasiTambahanData = async () => {
        if (!nilai || !nilai.id_user) return;

        try {
          setPrestasiTambahanLoading(true);
          const response = await axios.get(`${import.meta.env.VITE_API_URL}/pendaftaran/user/${nilai.id_user}`);

          if (response.data && response.data.success && response.data.data) {
            setPrestasiTambahanData(response.data.data);
          } else {
            console.error('Gagal mengambil data prestasi tambahan');
          }
        } catch (error) {
          console.error('Error fetching prestasi tambahan data:', error);
        } finally {
          setPrestasiTambahanLoading(false);
        }
      };

      fetchPrestasiTambahanData();
    }, [nilai]);

    // Fungsi untuk mengunduh file prestasi tambahan
    const handleDownloadPrestasiTambahan = async () => {
      if (!prestasiTambahanData || !prestasiTambahanData.dok_nilai_prestasi_tambahan) {
        toast.error('Tidak ada file prestasi tambahan untuk diunduh');
        return;
      }

      try {
        // Gunakan ID pendaftaran dan tipe dokumen untuk download
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/pendaftaran/download-file/${nilai.id_pendaftaran}/nilai_prestasi_tambahan`,
          { responseType: 'blob' }
        );

        // Ekstrak nama file dari path lengkap jika ada
        const filename = prestasiTambahanData.dok_nilai_prestasi_tambahan.split('/').pop() || 'nilai_prestasi_tambahan.pdf';

        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', filename);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
      } catch (error) {
        console.error('Error downloading file:', error);
        toast.error('Gagal mengunduh file');
      }
    };

    return (
      <div className="p-4">
        {prestasiTambahanLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : (
          <>
            <div className="mb-4">
              <h3 className="text-lg font-semibold mb-2">Deskripsi Prestasi Tambahan</h3>
              <div className="border border-gray-300 rounded-lg overflow-hidden">
                <div className="bg-gray-50 p-2 border-b flex items-center space-x-2">
                  <span className="font-bold p-1">B</span>
                  <span className="italic p-1">I</span>
                  <span className="underline p-1">U</span>
                  <span className="mx-1">|</span>
                  <span className="p-1">•</span>
                  <span className="p-1">1.</span>
                  <span className="p-1">[]</span>
                </div>
                <div className="p-4 min-h-[300px] bg-white">
                  {prestasiTambahanData?.keterangan_nilai_prestasi_tambahan ? (
                    <div
                      className="prose max-w-none h-full overflow-auto"
                      dangerouslySetInnerHTML={{ __html: prestasiTambahanData.keterangan_nilai_prestasi_tambahan }}
                    />
                  ) : (
                    <div className="text-gray-500 italic h-full flex items-center justify-center">
                      Belum ada deskripsi prestasi tambahan
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-semibold">File Pendukung</h3>
                <span className="text-sm text-gray-500">Format file: PDF, DOC, DOCX, JPG, JPEG, PNG</span>
              </div>

              {prestasiTambahanData?.dok_nilai_prestasi_tambahan ? (
                <div className="flex items-center justify-between p-3 border rounded-lg bg-gray-50">
                  <div className="flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <span className="text-sm truncate max-w-md">{prestasiTambahanData.dok_nilai_prestasi_tambahan}</span>
                  </div>
                  <button
                    onClick={handleDownloadPrestasiTambahan}
                    className="text-blue-500 hover:text-blue-700 text-sm flex items-center"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    <span>Download</span>
                  </button>
                </div>
              ) : (
                <div className="text-gray-500 italic p-3 border rounded-lg bg-gray-50">
                  Belum ada file pendukung
                </div>
              )}
            </div>
          </>
        )}
      </div>
    );
  };

  // Komponen untuk menampilkan detail dokumen
  const DokumenDetail = ({ dokumen }) => {
    // Daftar dokumen yang akan ditampilkan dengan mapping ke properti API
    const requiredDocs = {
      // Format: key dalam komponen: [label, key dalam API]
      foto: ['Pas Foto Terbaru Berwarna 4x6', 'dok_foto'],
      akta: ['Akta Kelahiran', 'dok_akta'],
      kk: ['Kartu Keluarga', 'dok_kk'],
      kia: ['Kartu Identitas Anak', 'dok_kia'],
      skhun: ['SKHUN', 'dok_skhun'],
      skdomisili: ['Surat Keterangan Domisili', 'dok_skdomisili'],
      sptjn_pendaftar: ['Surat Pernyataan Tidak Ada Pendaftar', 'dok_sptjn_pendaftar'],
      ijazah: ['Ijazah', 'dok_ijazah'],
      bukti_pendukung_afirmasi: ['Bukti Pendukung Afirmasi', 'dok_bukti_pendukung_afirmasi'],
      bukti_pendukung_mutasi: ['Bukti Pendukung Mutasi', 'dok_bukti_pendukung_mutasi'],
      keterangan_disabilitas: ['Keterangan Disabilitas', 'dok_keterangan_disabilitas'],
    };

    console.log('Data dokumen yang diterima (detail):', dokumen);

    // Cek apakah dokumen sudah diupload di database
    const cekDokumenTersedia = (key) => {
      // Jika kita tidak menerima objek dokumen yang valid, anggap semua dokumen TIDAK tersedia
      if (!dokumen) {
        return false;
      }

      // Dapatkan key yang sesuai di API
      const apiKey = requiredDocs[key][1];

      // Periksa apakah dokumen memiliki nilai yang valid untuk key API ini
      return dokumen[apiKey] && dokumen[apiKey] !== '' && dokumen[apiKey] !== null && dokumen[apiKey] !== undefined;
    };

    return (
      <div className="p-4">
        <h3 className="text-lg font-semibold mb-4">Status Dokumen</h3>
        <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-2">
          {Object.entries(requiredDocs).map(([key, [label]]) => {
            const tersedia = cekDokumenTersedia(key);
            return (
              <div key={key} className="flex items-center justify-between border-b pb-2">
                <span className="font-medium">{label}</span>
                <span className={`px-2 py-1 rounded-full text-xs ${tersedia ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                  {tersedia ? 'Tersedia' : 'Tidak Tersedia'}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const handleDownloadDocument = async (buktiDukung) => {
    try {


      const fileUrl = `${import.meta.env.VITE_BASE_URL}/content/uploads/pendaftaran/kk/${buktiDukung}`;

      const response = await axios.get(fileUrl, {
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;

      // Buat nama file berdasarkan tipe dan nama sekolah
      const fileName = `${buktiDukung}`;
      link.setAttribute('download', fileName);

      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading document:', error);
      toast.error('Terjadi kesalahan saat mengunduh dokumen');
    }
  };

  // Definisi kolom tabel
  const columns = [
    {
      key: 'checkbox',
      label: (
        <input
          type="checkbox"
          onChange={handleSelectAll}
          checked={data.length > 0 && data.filter(item => item.status === 0).every(item => selectedRows.includes(item.id))}
          className="form-checkbox h-5 w-5 text-blue-600"
        />
      ),
      render: (value, row) => (
        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            checked={selectedRows.includes(row.id)}
            onChange={() => handleCheckboxChange(row.id)}
            className="form-checkbox h-4 w-4 text-blue-600"
            // disabled={row.status === 1} // Nonaktifkan checkbox untuk siswa yang sudah diterima
            style={{
              cursor: 'pointer',
              opacity: 1
            }}
          />
          {/* <button
            onClick={() => handleReject(row.id)}
            className="text-red-500 hover:text-red-700 focus:outline-none"
            title="Tolak Pendaftaran"
            disabled={row.status === 1}
            style={{
              cursor: row.status === 1 ? 'not-allowed' : 'pointer',
              opacity: row.status === 1 ? 0.6 : 1
            }}
          >
            <FaTimes />
          </button> */}
        </div>
      )
    },
    {
      key: 'no_pendaftaran',
      label: 'No Pendaftaran',
    },
    {
      key: 'nama',
      label: 'Nama Siswa',
    },
    {
      key: 'ttl',
      label: 'TTL',
    },
    {
      key: 'jk',
      label: 'JK',
    },
    {
      key: 'asal_sekolah',
      label: 'Asal Sekolah',
    },
    {
      key: 'alamat',
      label: 'Alamat',
    },
    {
      key: 'dokumen',
      label: 'Dokumen',
      render: (value, row) => (
        <button
          onClick={() => handleColumnClick('dokumen', row)}
          className="text-blue-600 hover:text-blue-800 underline"
        >
          Lihat Dokumen
        </button>
      ),
    },
    {
      key: 'nilai',
      label: 'Nilai',
      render: (value, row) => (
        <div>
          <h3 className="text-md font-semibold mb-2">85</h3>
          <button
            onClick={() => handleColumnClick('nilai', row)}
            className="text-blue-600 hover:text-blue-800 flex items-center mt-1"
          >
            <FaFileAlt size={16} />
            <span className="ml-1">Detail Nilai</span>
          </button>
          <button
            onClick={() => handleColumnClick('nilaiTambahan', row)}
            className="text-blue-600 hover:text-blue-800 flex items-center mt-3"
          >
            <FaPlusCircle size={16} />
            <span className="ml-1">Nilai Tambahan</span>
          </button>
        </div>
      ),
    },
    {
      key: 'jarak',
      label: 'Jarak',
      render: (value) => `${value} km`,
    },
    {
      key: 'maps',
      label: 'Maps Lokasi',
      render: (_, row) => {
        if (!row.latitude || !row.longitude) {
          return (
            <span className="text-gray-500 italic">Belum ada lokasi</span>
          );
        }
        return (
          <div className="flex flex-col items-start">
            <button
              onClick={(e) => {
                e.stopPropagation();
                const location = {
                  id: row.id,
                  nama: row.nama,
                  latitude: row.latitude,
                  longitude: row.longitude
                };
                setSelectedLocation(location);
                setShowMaps(true);
              }}
              className="p-2 text-blue-500 hover:text-blue-700 flex items-center"
              title="Lihat Lokasi"
            >
              <FaMapMarkerAlt size={16} />
              <span className="ml-1">Lihat Lokasi</span>
            </button>
            {(row.lastValidasi1 == null) && (
              <button
                className="p-2 text-green-500 hover:text-green-700 flex items-center"
                title="Titik Awal"
              >
                <FaCheckCircle size={16} />
                <span className="ml-1">Titik Awal</span>
              </button>
            )}
            {(row.lastValidasi1 == 0) && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedVerifikasiData({
                    id: row.id,
                    nama: row.nama,
                    latitude: row.latitude,
                    longitude: row.longitude
                  });

                  setLokasiLama({
                    latitude: row.latitude,
                    longitude: row.longitude
                  });

                  setLokasiBaru({
                    latitude: row.latitudeLokasiBaru,
                    longitude: row.longitudeLokasiBaru
                  });

                  setBuktiPendukung(row.dok_kk);
                  setIdLokasiBaru(row.idLokasiBaru);

                  setIsValid1(null);
                  setIsValid2(null);

                  setIsValid1(row.lastValidasi1);
                  setIsValid2(row.lastValidasi2);

                  setShowVerifikasiModal(true);
                }}
                className="p-2 text-white rounded hover:text-white bg-red-500 flex items-center mt-1"
                title="Verifikasi Lokasi"
                disabled={verifikasiLoading[row.id]}
              >
                <FaTimes size={16} />
                <span className="ml-1">Butuh Verifikasi</span>
                {verifikasiLoading[row.id] && <span className="ml-1">...</span>}
              </button>
            )}
            {(row.lastValidasi1 == 1 && row.lastValidasi2 !== 1) && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedVerifikasiData({
                    id: row.id,
                    nama: row.nama,
                    latitude: row.latitude,
                    longitude: row.longitude
                  });

                  setLokasiLama({
                    latitude: row.latitude,
                    longitude: row.longitude
                  });

                  setLokasiBaru({
                    latitude: row.latitudeLokasiBaru,
                    longitude: row.longitudeLokasiBaru
                  });

                  setBuktiPendukung(row.dok_kk);
                  setIdLokasiBaru(row.idLokasiBaru);

                  setIsValid1(null);
                  setIsValid2(null);

                  setIsValid1(row.lastValidasi1);
                  setIsValid2(row.lastValidasi2);

                  setShowVerifikasiModal(true);
                }}
                className="p-2 text-green-500 rounded hover:text-green-700 flex items-center mt-1"
                title="Verifikasi Lokasi"
                disabled={verifikasiLoading[row.id]}
              >
                <FaCheckCircle size={16} />
                <span className="ml-1">Proses Admin</span>
                {verifikasiLoading[row.id] && <span className="ml-1">...</span>}
              </button>
            )}
            {(row.lastValidasi1 == 1 && row.lastValidasi2 == 1) && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedVerifikasiData({
                    id: row.id,
                    nama: row.nama,
                    latitude: row.latitude,
                    longitude: row.longitude
                  });

                  setLokasiLama({
                    latitude: row.latitude,
                    longitude: row.longitude
                  });

                  setLokasiBaru({
                    latitude: row.latitudeLokasiBaru,
                    longitude: row.longitudeLokasiBaru
                  });

                  setBuktiPendukung(row.dok_kk);
                  setIdLokasiBaru(row.idLokasiBaru);

                  setIsValid1(null);
                  setIsValid2(null);

                  setIsValid1(row.lastValidasi1);
                  setIsValid2(row.lastValidasi2);

                  setShowVerifikasiModal(true);
                }}
                className="p-2 text-green-500 rounded hover:text-green-700 flex items-center mt-1"
                title="Verifikasi Lokasi"
                disabled={verifikasiLoading[row.id]}
              >
                <FaCheckCircle size={16} />
                <span className="ml-1">Perubahan Valid</span>
                {verifikasiLoading[row.id] && <span className="ml-1">...</span>}
              </button>
            )}
          </div>
        );
      }
    },
    {
      key: 'waktu',
      label: 'Waktu Daftar',
    },
    {
      key: 'status',
      label: 'Status',
      render: (value) => (
        <span className={`px-2 py-1 rounded ${value === 1 ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>
          {value === 1 ? 'Diterima' : 'Mendaftar'}
        </span>
      ),
    },
  ];

  const toggleSidebar = () => setIsOpen(!isOpen);

  return (
    <AdminGuard>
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
        theme="light"
        style={{
          fontSize: '14px',
          fontWeight: '500',
          textAlign: 'center',
          width: 'auto',
          minWidth: '300px'
        }}
      />
      <div className="min-h-screen flex flex-col bg-[#EBEBEB]">
        <div className="fixed top-0 w-full z-50">
          <AdminHeader isOpen={isOpen} toggleSidebar={toggleSidebar} />
        </div>

        <div className="flex flex-1 pt-[60px]">
          <div className="fixed left-0 h-[calc(100vh-73px)] z-40">
            <AdminSidebar isOpen={isOpen} toggleSidebar={toggleSidebar} isMobile={isMobile} userData={userData} />
          </div>

          <div className={`flex-1 ${isOpen ? 'md:ml-64' : ''}`}>
            <div className="p-2 sm:p-4">
              <Card className="h-full w-[calc(100vw-16px)] sm:w-full overflow-x-auto shadow-lg">
                <div className="p-2 sm:p-4">
                  <div className="mb-4 sm:mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <Typography variant="h5" color="blue-gray" className="text-lg sm:text-xl">
                      Penerimaan Prestasi
                    </Typography>
                    <SaveButton
                      onClick={handleKonfirmasiPenerimaan}
                      disabled={
                        // selectedRows.length === 0 ||
                        loading ||
                        penerimaanDitutup
                        // Tombol dinonaktifkan hanya jika tidak ada siswa yang belum diterima di antara yang dipilih
                        // !selectedRows.some(id => {
                        //   const item = data.find(item => item.id === id);
                        //   return item && item.status === 0;
                        // })
                      }
                    >
                      Simpan Sebagai Siswa Diterima
                    </SaveButton>
                  </div>
                  <div className="overflow-x-auto">
                    <TableContainer
                      title="Data Pendaftar Jalur Prestasi"
                      subtitle="Daftar peserta didik yang mendaftar melalui jalur prestasi"
                    >
                      {loading ? (
                        <div>Loading...</div>
                      ) : error ? (
                        <div>Error: {error}</div>
                      ) : (
                        <Table
                          data={data}
                          columns={columns}
                        >
                          {({ currentItems }) => (
                            <tbody>
                              {currentItems.map((item, index) => (
                                <tr
                                  key={index}
                                  className="even:bg-blue-gray-50/50"
                                >
                                  {columns.map((column) => (
                                    <td
                                      key={column.key}
                                      className={`p-4 ${column.key === 'nilai' || column.key === 'dokumen' ? '' : 'cursor-default'}`}
                                    >
                                      <Typography
                                        variant="small"
                                        color="blue-gray"
                                        className="font-normal"
                                      >
                                        {column.render ? column.render(item[column.key], item) : item[column.key]}
                                      </Typography>
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          )}
                        </Table>
                      )}
                    </TableContainer>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>

        {/* Modal Maps */}
        <Dialog
          open={showMaps}
          handler={() => {
            setShowMaps(false);
          }}
          size="xl"
        >
          <div className="p-0 overflow-hidden">
            <div className="relative">
              <button
                onClick={clearSelectedLocation}
                className="absolute top-2 right-2 z-10 bg-white p-2 rounded-full shadow-md"
                title="Reset Lokasi"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
                </svg>
              </button>
              <div className="h-[70vh]">
                {markers.length === 0 ? (
                  <div className="flex items-center justify-center h-full bg-gray-50">
                    <p className="text-gray-500 text-center">
                      Belum ada pendaftar dengan data lokasi yang valid<br />
                      Silakan pastikan data koordinat sudah diisi dengan benar
                    </p>
                  </div>
                ) : (
                  <Maps
                    center={selectedLocation ?
                      {
                        lat: typeof selectedLocation.latitude === 'number' ? selectedLocation.latitude : parseFloat(selectedLocation.latitude),
                        lng: typeof selectedLocation.longitude === 'number' ? selectedLocation.longitude : parseFloat(selectedLocation.longitude)
                      } :
                      markers.length > 0 ?
                        {
                          lat: markers[0].latitude,
                          lng: markers[0].longitude
                        } :
                        center
                    }
                    coordinates={selectedLocation ?
                      {
                        lat: typeof selectedLocation.latitude === 'number' ? selectedLocation.latitude : parseFloat(selectedLocation.latitude),
                        lng: typeof selectedLocation.longitude === 'number' ? selectedLocation.longitude : parseFloat(selectedLocation.longitude)
                      } :
                      null
                    }
                    address={address}
                    mapType={mapType}
                    setMapType={setMapType}
                    isLocating={isLocating}
                    onMapLoad={(map) => {
                      setIsMapLoaded(true);
                      console.log('Map loaded with markers:', markers); // Debug loaded markers
                    }}
                    handleMapClick={(e) => {
                      // Disable lokasi tidak bisa dipindahkan
                      // const lat = e.latLng.lat();
                      // const lng = e.latLng.lng();
                      // setSelectedLocation({ ...selectedLocation, latitude: lat, longitude: lng });
                    }}
                    isMapLoaded={isMapLoaded}
                    containerStyle={{ width: '100%', height: '100%' }}
                    setCoordinates={(coords) => {
                      // Disable lokasi tidak bisa dipindahkan
                      // setSelectedLocation({ ...selectedLocation, ...coords });
                    }}
                    setAddress={setAddress}
                    additionalMarkers={markers.map(marker => ({
                      position: {
                        lat: marker.latitude,
                        lng: marker.longitude
                      },
                      title: `${marker.nama} - ${marker.jarak} KM`,
                      info: `
                        Nama: ${marker.nama}
                        Jarak: ${marker.jarak} KM
                        Alamat: ${marker.alamat}
                      `
                    }))}
                  />
                )}
              </div>
            </div>
          </div>
        </Dialog>

        {/* Dialog Detail Siswa */}
        <Dialog
          open={showDetailDialog}
          handler={() => setShowDetailDialog(false)}
          className="min-w-[90%] md:min-w-[80%] max-w-[85%] min-h-[65%]"
          size="xl"
        >
          <div className="flex justify-between items-center p-4 border-b">
            <Typography variant="h6">
              Detail {detailType === 'nilai' ? 'Nilai' : detailType === 'nilaiTambahan' ? 'Nilai Tambahan' : 'Dokumen'} - {selectedStudent?.nama}
            </Typography>
            <button
              onClick={() => setShowDetailDialog(false)}
              className="p-2 hover:bg-gray-100 rounded-full"
            >
              <FaTimes className="h-5 w-5" />
            </button>
          </div>
          <div>
            {detailType === 'nilai' && selectedStudent && (
              <NilaiDetail nilai={{ ...selectedStudent.detail_nilai, id_user: selectedStudent.id_user }} />
            )}
            {detailType === 'nilaiTambahan' && selectedStudent && (
              <NilaiTambahan nilai={{ ...selectedStudent.detail_nilai, id_user: selectedStudent.id_user }} />
            )}
            {detailType === 'dokumen' && selectedStudent && (
              <DokumenDetail dokumen={selectedStudent.detail_dokumen} />
            )}
          </div>
        </Dialog>

        {/* Modal Verifikasi Lokasi */}
        <Dialog
          open={showVerifikasiModal}
          handler={() => {
            setShowVerifikasiModal(false);
            setBuktiPendukung(null);
          }}
          size="xl"
        >
          <div className="p-4 overflow-hidden">
            <div className="flex justify-between items-center mb-4">
              <Typography variant="h5" color="blue-gray">
                Verifikasi Lokasi {selectedVerifikasiData?.nama}
              </Typography>
              <button
                onClick={() => {
                  setShowVerifikasiModal(false);
                  setBuktiPendukung(null);
                }}
                className="p-2 rounded-full hover:bg-gray-200"
              >
                <FaTimes />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              {/* Maps Lokasi Lama */}
              <div className="border rounded-lg overflow-hidden">
                <div className="bg-blue-50 p-2 font-medium">Titik Lokasi Lama</div>
                <div className="h-[300px] relative">
                  {lokasiLama && (
                    <Maps
                      center={{
                        lat: typeof lokasiLama.latitude === 'number' ? lokasiLama.latitude : parseFloat(lokasiLama.latitude),
                        lng: typeof lokasiLama.longitude === 'number' ? lokasiLama.longitude : parseFloat(lokasiLama.longitude)
                      }}
                      coordinates={{
                        lat: typeof lokasiLama.latitude === 'number' ? lokasiLama.latitude : parseFloat(lokasiLama.latitude),
                        lng: typeof lokasiLama.longitude === 'number' ? lokasiLama.longitude : parseFloat(lokasiLama.longitude)
                      }}
                      mapType="roadmap"
                      isMapLoaded={true}
                      containerStyle={{ width: '100%', height: '100%' }}
                    />
                  )}
                </div>
                <div className="p-2 bg-gray-50">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="border rounded p-2 bg-blue-50">
                      <p className="text-xs font-semibold mb-1">Latitude</p>
                      <p className="text-sm font-mono">{lokasiLama?.latitude}</p>
                    </div>
                    <div className="border rounded p-2 bg-blue-50">
                      <p className="text-xs font-semibold mb-1">Longitude</p>
                      <p className="text-sm font-mono">{lokasiLama?.longitude}</p>
                    </div>
                  </div>
                  <p className="text-xs mt-2 text-gray-500 italic">Koordinat asli yang diinput oleh pendaftar</p>
                </div>
              </div>

              {/* Maps Lokasi Baru */}
              <div className="border rounded-lg overflow-hidden">
                <div className="bg-green-50 p-2 font-medium">Titik Lokasi Baru </div>
                <div className="h-[300px] relative">
                  {lokasiBaru && (
                    <Maps
                      center={{
                        lat: typeof lokasiBaru.latitude === 'number' ? lokasiBaru.latitude : parseFloat(lokasiBaru.latitude),
                        lng: typeof lokasiBaru.longitude === 'number' ? lokasiBaru.longitude : parseFloat(lokasiBaru.longitude)
                      }}
                      coordinates={{
                        lat: typeof lokasiBaru.latitude === 'number' ? lokasiBaru.latitude : parseFloat(lokasiBaru.latitude),
                        lng: typeof lokasiBaru.longitude === 'number' ? lokasiBaru.longitude : parseFloat(lokasiBaru.longitude)
                      }}
                      mapType="roadmap"
                      isMapLoaded={true}
                      containerStyle={{ width: '100%', height: '100%' }}
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Informasi Koordinat */}
            <div className="flex justify-between mb-4">
              <div className="flex-1 mr-2 border rounded-lg p-3 bg-blue-50">
                <p className="text-sm font-semibold mb-2">Koordinat Lokasi Lama:</p>
                <div className="flex justify-between">
                  <div className="flex items-center">
                    <span className="font-semibold mr-1">Lat:</span>
                    <span className="font-mono">{lokasiLama?.latitude}</span>
                  </div>
                  <div className="flex items-center">
                    <span className="font-semibold mr-1">Long:</span>
                    <span className="font-mono">{lokasiLama?.longitude}</span>
                  </div>
                </div>
              </div>
              <div className="flex-1 ml-2 border rounded-lg p-3 bg-green-50">
                <p className="text-sm font-semibold mb-2">Koordinat Lokasi Baru:</p>
                <div className="flex justify-between">
                  <div className="flex items-center">
                    <span className="font-semibold mr-1">Lat:</span>
                    <span className="font-mono">{lokasiBaru?.latitude}</span>
                  </div>
                  <div className="flex items-center">
                    <span className="font-semibold mr-1">Long:</span>
                    <span className="font-mono">{lokasiBaru?.longitude}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Form Upload Bukti Pendukung */}
            <div className="border rounded-lg p-4 mb-4">
              <Typography variant="h6" color="blue-gray" className="mb-2">
                Bukti Pendukung
              </Typography>
              <div className="flex items-center gap-4">
                {/* <label className="flex items-center gap-2 cursor-pointer p-2 border rounded hover:bg-gray-50">
                              <FaUpload />
                              <span>{buktiPendukung ? buktiPendukung.name : 'Pilih File'}</span>
                              <input
                                type="file"
                                className="hidden"
                                onChange={handleUploadBukti}
                                accept="image/*,.pdf"
                              />
                            </label> */}
                {buktiPendukung && (<button
                  className="ml-2 bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600"
                  onClick={() => handleDownloadDocument(buktiPendukung)}
                >
                  Download
                </button>)}
                {(isValid1 != 1) && (
                  <span className="text-sm text-red-600">Belum divalidasi</span>
                )}
                {(isValid1 == 1 && isValid2 == 0) && (
                  <span className="text-sm text-green-600">proses validasi admin dispendik</span>
                )}
                {(isValid1 == 1 && isValid2 == 1) && (
                  <span className="text-sm text-green-600">titik perubahan valid</span>
                )}
              </div>
            </div>

            {/* Tombol Verifikasi */}
            {(isValid1 != 1) && (<div className="flex justify-end">
              <button
                onClick={handleSubmitVerifikasi}
                className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded flex items-center gap-2"
                disabled={verifikasiLoading[selectedVerifikasiData?.id]}
              >
                <FaCheckCircle />
                <span>Verifikasi Lokasi</span>
                {verifikasiLoading[selectedVerifikasiData?.id] && <span className="ml-1">...</span>}
              </button>
            </div>)}
          </div>
        </Dialog>
        <AdminFooter />
      </div>
    </AdminGuard>
  );
};

export default TerimaPrestasi;