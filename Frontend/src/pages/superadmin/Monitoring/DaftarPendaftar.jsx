import React, { useState, useRef, useEffect, useCallback } from 'react';
import axios from 'axios';
import moment from 'moment';
import { Card, Typography, Select, Option, Dialog } from "@material-tailwind/react";
import SuperAdminSidebar from '../../../components/common/superadmin/SuperAdminSidebar';
import SuperAdminHeader from '../../../components/common/superadmin/SuperAdminHeader';
import SuperAdminFooter from '../../../components/common/superadmin/SuperAdminFooter';
import Table from '../../../components/table/TableVariant/Table';
import { AddButton, DownloadButton, EditButton, DeleteButton } from '../../../components/element/Button/variant';
import FormDialog from '../../../components/dialog/FormDialog';
import useFormDialog from '../../../components/dialog/useFormDialog';
import DeleteDialog from '../../../components/dialog/DeleteDialog';
import PendaftarForm from '../Components/PendaftarForm';
import { SuperAdminGuard } from '../../../utils/AuthGuard';
import { FaDownload, FaInfoCircle, FaTimes, FaPlusCircle } from 'react-icons/fa';
import { FiDownload } from 'react-icons/fi'
import toast from 'react-hot-toast';

const DaftarPendaftar = () => {
  const [isOpen, setIsOpen] = useState(window.innerWidth >= 768);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({});
  const [tingkatan, setTingkatan] = useState('SEMUA');
  const [jalur, setJalur] = useState('semuaJalurPendaftaran');
  const [tipeSekolah, setTipeSekolah] = useState('semua');
  const [sekolahTujuan, setSekolahTujuan] = useState('semua');
  const formDialog = useFormDialog();
  const [deleteDialog, setDeleteDialog] = useState({ open: false, data: null });
  const [pendaftarList, setPendaftarList] = useState([]);
  const [userData, setUserData] = useState(null);
  const [initialized, setInitialized] = useState(false);
  const tableRef = useRef(null);
  // Tambahkan state untuk tipe detail yang ditampilkan
  const [detailType, setDetailType] = useState(null);
  // Tambahkan state untuk dialog detail siswa
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const [filterSekolahTujuan, setFilterSekolahTujuan] = useState([]);

  useEffect(() => {
    const fetchFilterSekolahTujuan = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/tipe-sekolah`);
        const result = await response.json();

        if (result.success && Array.isArray(result.data)) {
          const mapped = result.data.map(item => ({
            value: item.id_tipe_sekolah.toString(),
            label: item.nama
          }));
          setFilterSekolahTujuan([{ value: 'semua', label: 'Semua Tipe Sekolah' }, ...mapped]);
        }
      } catch (err) {
        console.error('Gagal ambil tipe sekolah:', err);
      }
    };

    fetchFilterSekolahTujuan();
  }, []);

  // Fungsi untuk mendapatkan headers dengan token
  const getHeaders = useCallback((includeContentType = true) => {
    if (!userData || !userData.token) {
      toast.error('Sesi anda telah berakhir, silahkan login kembali');
      setTimeout(() => {
        localStorage.removeItem('userData');
        window.location.href = '/login';
      }, 2000);
      return new Headers();
    }

    const headers = new Headers();
    headers.append('Authorization', `Bearer ${userData.token}`);

    if (includeContentType) {
      headers.append('Content-Type', 'application/json');
    }

    return headers;
  }, [userData]);

  // Fungsi untuk handle unauthorized response
  const handleUnauthorized = () => {
    toast.error('Sesi anda telah berakhir, silahkan login kembali');
    localStorage.removeItem('userData');
    setTimeout(() => {
      window.location.href = '/login';
    }, 2000);
  };

  // Fungsi untuk mendapatkan parameter jenjang berdasarkan grup user
  const getJenjangParam = useCallback(() => {
    if (!userData) return '';

    const idGrupUser = userData.id_grup_user;
    console.log('Get jenjang param untuk grup user:', idGrupUser);

    // Jika SuperAdmin, tidak perlu parameter jenjang
    if (idGrupUser === 1) {
      console.log('SuperAdmin: tidak menggunakan filter jenjang');
      return '';
    }

    // Parameter jenjang sesuai bidang admin
    const jenjangMapping = {
      4: 'jenjang=paud',    // Admin PAUD/TK -> lihat pendaftar TK/PAUD
      5: 'jenjang=sd',      // Admin SD -> lihat pendaftar SD/MI
      6: 'jenjang=smp',     // Admin SMP -> lihat pendaftar SMP/MTs
      7: 'jenjang=kemenag'  // Admin Kemenag -> lihat pendaftar RA/MI/MTs
    };

    const param = jenjangMapping[idGrupUser] || '';
    console.log('Parameter jenjang yang digunakan:', param);
    return param;
  }, [userData]);

  // Fungsi untuk memfilter data berdasarkan tipe sekolah tujuan
  const filterData = useCallback((dataArray) => {
    if (!dataArray || !Array.isArray(dataArray)) {
      console.log('Data array kosong atau invalid');
      return [];
    }

    const idGrupUser = userData?.id_grup_user;
    console.log('Filter data untuk grup user:', idGrupUser);

    // Jika SuperAdmin, tampilkan semua data
    if (idGrupUser === 1) {
      console.log('SuperAdmin: menampilkan semua data');
      return dataArray;
    }

    // Mapping id_tipe_sekolah untuk setiap jenjang
    const tipeSekolahMapping = {
      4: [112, 122],                // PAUD/TK: TK, RA
      5: [211, 212, 221, 222],      // SD: SDN, SDS, MIN, MIS
      6: [311, 312, 321, 322],      // SMP: SMPN, SMPS, MTSN, MTSS
      7: [122, 221, 222, 321, 322]  // Kemenag: RA, MIN, MIS, MTSN, MTSS
    };

    // Mapping slug ke id_tipe_sekolah
    const slugToIdMapping = {
      'TK': 112,
      'RA': 122,
      'SDN': 211,
      'SDS': 212,
      'MIN': 221,
      'MIS': 222,
      'MI': 221,  // MI (tanpa N/S) untuk menangkap MI secara umum
      'SMP': 311,
      'SMPS': 312,
      'MTSN': 321,
      'MTSS': 322,
      'MTS': 321  // MTS (tanpa N/S) untuk menangkap MTS secara umum
    };

    // Mapping jenjang untuk identifikasi berdasarkan kode awal id_sekolah
    const jenjangMapping = {
      4: ['11', '12'],    // PAUD/TK: 11x, 12x
      5: ['21', '22'],    // SD: 21x, 22x
      6: ['31', '32'],    // SMP: 31x, 32x
      7: ['12', '22', '32'] // Kemenag: 12x (RA), 22x (MI), 32x (MTs)
    };

    // Mapping id_jenjang ke grup user
    const jenjangToGrupMapping = {
      1: [4],     // PAUD/TK (id_jenjang 1)
      2: [5, 7],  // SD/MI (id_jenjang 2) - bisa dilihat oleh admin SD dan Kemenag
      3: [6, 7]   // SMP/MTs (id_jenjang 3) - bisa dilihat oleh admin SMP dan Kemenag
    };

    // Filter data berdasarkan sekolah tujuan
    const filteredData = dataArray.filter(item => {
      // Jika tidak ada data sekolah tujuan, tolak
      if (!item?.raw?.sekolah_tujuan_1_data || !item?.raw?.sekolah_tujuan_2_data || !item?.raw?.sekolah_tujuan_3_data) {
        console.log(`${item?.nama || 'Unknown'}: Tidak ada data sekolah tujuan, ditolak`);
        return false;
      }

      const namaItem = item?.nama || 'Unknown';
      let sekolahTujuan = item.raw.sekolah_tujuan_1_data;

      if (item.raw.status_pilihan_2 == 1) {
        sekolahTujuan = item.raw.sekolah_tujuan_2_data;
      } else if (item.raw.status_pilihan_3 == 1) {
        sekolahTujuan = item.raw.sekolah_tujuan_3_data;
      }
      const namaSekolahTujuan = sekolahTujuan.nama || 'Unknown';

      // Coba dapatkan id_tipe_sekolah dari berbagai tempat
      let tipeSekolahId = null;

      // Prioritas 1: id_tipe_sekolah dari sekolah_tujuan_data
      if (sekolahTujuan.id_tipe_sekolah) {
        tipeSekolahId = parseInt(sekolahTujuan.id_tipe_sekolah);
      }
      // Prioritas 2: id_tipe_sekolah dari tipe_sekolah
      else if (sekolahTujuan.tipe_sekolah?.id_tipe_sekolah) {
        tipeSekolahId = parseInt(sekolahTujuan.tipe_sekolah.id_tipe_sekolah);
      }
      // Prioritas 3: Coba dapatkan dari slug
      else if (sekolahTujuan.tipe_sekolah?.slug) {
        const slug = sekolahTujuan.tipe_sekolah.slug.toUpperCase();
        if (slugToIdMapping[slug]) {
          tipeSekolahId = slugToIdMapping[slug];
        }
      }
      // Prioritas 4: Coba dapatkan dari nama sekolah tujuan (hanya untuk kode tipe sekolah)
      else if (namaSekolahTujuan) {
        const namaSekolah = namaSekolahTujuan.toUpperCase();
        console.log(`${namaItem}: Memeriksa nama sekolah tujuan untuk kode tipe:`, namaSekolah);

        // Cek apakah nama mengandung kode tipe sekolah (SDN, MIN, dll)
        for (const [slug, id] of Object.entries(slugToIdMapping)) {
          // Pastikan kita mencari kode yang diikuti spasi atau di akhir nama
          // untuk menghindari false positive (mis. MISTER tidak akan cocok dengan MIS)
          if (namaSekolah.includes(slug + ' ') || namaSekolah.includes(' ' + slug) || namaSekolah.endsWith(slug)) {
            tipeSekolahId = id;
            console.log(`${namaItem} (${namaSekolahTujuan}): Menemukan kode ${slug} dalam nama sekolah -> id_tipe_sekolah:`, tipeSekolahId);
            break;
          }
        }
      }

      // Jika berhasil mendapatkan id_tipe_sekolah, cek apakah sesuai dengan mapping
      if (tipeSekolahId !== null) {
        const allowed = tipeSekolahMapping[idGrupUser].includes(tipeSekolahId);
        console.log(`${namaItem} (${namaSekolahTujuan}): id_tipe_sekolah ${tipeSekolahId} untuk grup ${idGrupUser}: ${allowed ? 'Diizinkan' : 'Ditolak'}`);
        return allowed;
      }

      // Fallback 1: Cek berdasarkan id_jenjang jika tersedia
      if (sekolahTujuan.id_jenjang) {
        const idJenjang = parseInt(sekolahTujuan.id_jenjang);
        const allowedGrups = jenjangToGrupMapping[idJenjang] || [];
        const allowed = allowedGrups.includes(idGrupUser);
        console.log(`${namaItem} (${namaSekolahTujuan}): Menggunakan id_jenjang ${idJenjang} untuk grup ${idGrupUser}: ${allowed ? 'Diizinkan' : 'Ditolak'}`);
        return allowed;
      }

      // Fallback 2: Cek berdasarkan kode awal id_sekolah
      if (sekolahTujuan.id_sekolah) {
        const idSekolah = sekolahTujuan.id_sekolah.toString();
        // Cek 2 digit awal dari id_sekolah untuk menentukan jenjang
        if (idSekolah.length >= 2) {
          const kodeAwal = idSekolah.substring(0, 2);
          const jenjangKodes = jenjangMapping[idGrupUser] || [];

          const jenjangMatch = jenjangKodes.includes(kodeAwal);
          console.log(`${namaItem} (${namaSekolahTujuan}): Menggunakan kode awal id_sekolah ${kodeAwal} untuk grup ${idGrupUser}: ${jenjangMatch ? 'Diizinkan' : 'Ditolak'}`);
          return jenjangMatch;
        }
      }

      // Jika tidak bisa menentukan jenjang dengan cara apapun, izinkan data untuk menghindari kehilangan data
      console.log(`${namaItem} (${namaSekolahTujuan}): Tidak dapat menentukan jenjang sekolah tujuan, DIIZINKAN untuk menghindari kehilangan data`);
      return true;
    });

    console.log(`Total data setelah filter untuk grup ${idGrupUser}:`, filteredData.length);
    return filteredData;
  }, [userData]);

  // Ambil data user saat komponen mount
  useEffect(() => {
    const loadUserData = () => {
      const userDataString = localStorage.getItem('userData');
      if (userDataString) {
        try {
          const parsedUserData = JSON.parse(userDataString);
          setUserData(parsedUserData);
        } catch (error) {
          console.error('Error parsing user data:', error);
          toast.error('Terjadi kesalahan saat memuat data pengguna');
          setTimeout(() => {
            localStorage.removeItem('userData');
            window.location.href = '/login';
          }, 2000);
        }
      } else {
        toast.error('Sesi anda telah berakhir, silahkan login kembali');
        setTimeout(() => {
          window.location.href = '/login';
        }, 2000);
      }
      setInitialized(true);
    };

    loadUserData();
  }, []);

  // // Komponen untuk menampilkan detail dokumen
  // const DokumenDetail = ({ dokumen }) => {
  //   // Daftar dokumen yang akan ditampilkan dengan mapping ke properti API
  //   const requiredDocs = {
  //     // Format: key dalam komponen: [label, key dalam API]
  //     foto: ['Pas Foto Terbaru Berwarna 4x6', 'dok_foto'],
  //     akta: ['Akta Kelahiran', 'dok_akta'],
  //     kk: ['Kartu Keluarga', 'dok_kk'],
  //     kia: ['Kartu Identitas Anak', 'dok_kia'],
  //     skhun: ['SKHUN', 'dok_skhun'],
  //     skdomisili: ['Surat Keterangan Domisili', 'dok_skdomisili'],
  //     sptjn_pendaftar: ['Surat Pernyataan Tidak Ada Pendaftar', 'dok_sptjn_pendaftar'],
  //     ijazah: ['Ijazah', 'dok_ijazah'],
  //     bukti_pendukung_afirmasi: ['Bukti Pendukung Afirmasi', 'dok_bukti_pendukung_afirmasi'],
  //     bukti_pendukung_mutasi: ['Bukti Pendukung Mutasi', 'dok_bukti_pendukung_mutasi'],
  //     keterangan_disabilitas: ['Keterangan Disabilitas', 'dok_keterangan_disabilitas'],
  //   };

  //   console.log('Data dokumen yang diterima (detail):', dokumen);

  //   // Cek apakah dokumen sudah diupload di database
  //   const cekDokumenTersedia = (key) => {
  //     // Jika kita tidak menerima objek dokumen yang valid, anggap semua dokumen TIDAK tersedia
  //     if (!dokumen) {
  //       return false;
  //     }

  //     // Dapatkan key yang sesuai di API
  //     const apiKey = requiredDocs[key][1];

  //     // Periksa apakah dokumen memiliki nilai yang valid untuk key API ini
  //     return dokumen[apiKey] && dokumen[apiKey] !== '' && dokumen[apiKey] !== null && dokumen[apiKey] !== undefined;
  //   };

  //   return (
  //     <div className="p-4">
  //       <h3 className="text-lg font-semibold mb-4">Status Dokumen</h3>
  //       <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-2">
  //         {Object.entries(requiredDocs).map(([key, [label]]) => {
  //           const tersedia = cekDokumenTersedia(key);
  //           // Fungsi ini mengembalikan URL jika tersedia

  //           return (
  //             <div key={key} className="flex items-center justify-between border-b pb-2">
  //               <span className="font-medium">{label}</span>
  //               <span className="flex items-center gap-2">
  //                 <span className={`px-2 py-1 rounded-full text-xs ${tersedia ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
  //                   {tersedia ? 'Tersedia' : 'Tidak Tersedia'}
  //                 </span>
  //                 {tersedia && (
  //                   <a href={tersedia} target="_blank" rel="noopener noreferrer" download>
  //                     <FaDownload className="text-green-600 hover:text-green-800" />
  //                   </a>
  //                 )}
  //               </span>
  //             </div>
  //           );
  //         })}
  //       </div>
  //     </div>
  //   );
  // };

  const fetchPendaftar = useCallback(async () => {
    if (!initialized) return;

    try {
      setLoading(true);
      const headers = getHeaders();

      // Tambahkan parameter jenjang jika user adalah admin bidang
      const jenjangParam = getJenjangParam();
      const endpoint = `${import.meta.env.VITE_API_URL}/pendaftaran${jenjangParam ? `?${jenjangParam}` : ''}`;

      const response = await fetch(endpoint, {
        method: 'GET',
        headers: headers,
        credentials: 'include'
      });

      if (!response.ok) {
        if (response.status === 401) {
          handleUnauthorized();
          return;
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      if (!result.data || !Array.isArray(result.data)) {
        console.error('Data tidak valid:', result);
        toast.error('Format data tidak valid');
        return;
      }

      // Log contoh data pertama untuk melihat struktur lengkap
      // if (result.data.length > 0) {
      //   console.log('Contoh struktur data dari API:', {
      //     item: result.data[0],
      //     sekolahTujuanData: result.data[0]?.sekolah_tujuan_data || 'Tidak ada',
      //     idTipeSekolah: result.data[0]?.sekolah_tujuan_data?.id_tipe_sekolah || 'Tidak ada',
      //     tipeSekolah: result.data[0]?.sekolah_tujuan_data?.tipe_sekolah || 'Tidak ada',
      //     sekolahTujuan1: result.data[0]?.sekolah_tujuan_1_nama || 'Tidak ada',
      //     sekolahTujuan2: result.data[0]?.sekolah_tujuan_2_nama || 'Tidak ada',
      //     sekolahTujuan3: result.data[0]?.sekolah_tujuan_3_nama || 'Tidak ada'
      //   });
      // }

      // Transform data dengan informasi lengkap
      const transformedData = result.data.map(item => {
        // Coba dapatkan id_tipe_sekolah dari berbagai tempat
        let idTipeSekolah = null;
        if (item?.sekolah_tujuan_data?.id_tipe_sekolah) {
          idTipeSekolah = item.sekolah_tujuan_data.id_tipe_sekolah;
        } else if (item?.sekolah_tujuan_data?.tipe_sekolah?.id_tipe_sekolah) {
          idTipeSekolah = item.sekolah_tujuan_data.tipe_sekolah.id_tipe_sekolah;
        }


        // Simpan data sekolah tujuan dari API
        const sekolahTujuan1 = item.sekolah_tujuan_1_data.nama || item.sekolah_tujuan_data?.nama || '-';
        const sekolahTujuan2 = item.sekolah_tujuan_2_data?.nama || '-';
        const sekolahTujuan3 = item.sekolah_tujuan_3_data?.nama || '-';


        return {
          id_pendaftaran: item.id_pendaftaran,
          nik: item.nik || '',
          nisn: item.nisn,
          nama: item.nama_siswa,
          nama_ayah: item.nama_ayah || '-',
          nama_ibu: item.nama_ibu || '-',
          tempat_tanggal_lahir: `${item.tempat_lahir}, ${moment(item.tanggal_lahir).format('DD-MM-YYYY')}`,
          sekolah_asal: item.sekolah_asal || item.sekolah_asal_data?.nama || '-',
          sekolah_tujuan_1: sekolahTujuan1 || '-',
          sekolah_tujuan_2: sekolahTujuan2 || '-',
          sekolah_tujuan_3: sekolahTujuan3 || '-',
          sesuai_titik_dapodik: item.sesuai_titik_dapodik === 1,
          raw: item,
          identifier: item.nik || item.nisn,
          detail_dokumen: {
            dok_kk: item.dok_kk,
            dok_kia: item.dok_kia,
            dok_foto: item.dok_foto,
            dok_akta: item.dok_akta,
            dok_skhun: item.dok_skhun,
            skdomisili: item.skdomisili,
            sptjn_pendaftar: item.sptjn_pendaftar,
            ijazah: item.ijazah,
            bukti_pendukung_afirmasi: item.bukti_pendukung_afirmasi,
            bukti_pendukung_mutasi: item.bukti_pendukung_mutasi,
            keterangan_disabilitas: item.keterangan_disabilitas,
          }
        };
      });

      console.log('Data setelah transformasi:', {
        total: transformedData.length,
        sample: transformedData[0] ? {
          id: transformedData[0].id_pendaftaran,
          nama: transformedData[0].nama,
          raw: transformedData[0].raw ? 'Ada' : 'Tidak ada'
        } : 'No data'
      });

      // Filter data berdasarkan role
      const filteredData = filterData(transformedData);
      console.log('Data setelah filter:', {
        totalSebelum: transformedData.length,
        totalSetelah: filteredData.length
      });

      // Jika login sebagai bidang PAUD/TK, filter lagi untuk hanya menampilkan sekolah tujuan TK atau RA
      if (userData?.id_grup_user === 4) {
        const paudFilteredData = filteredData.filter(item => {
          // Dapatkan id_tipe_sekolah dari sekolah tujuan
          let tipeSekolahId = null;
          const sekolahTujuan = item.raw?.sekolah_tujuan_data;

          if (sekolahTujuan?.id_tipe_sekolah) {
            tipeSekolahId = parseInt(sekolahTujuan.id_tipe_sekolah);
          } else if (sekolahTujuan?.tipe_sekolah?.id_tipe_sekolah) {
            tipeSekolahId = parseInt(sekolahTujuan.tipe_sekolah.id_tipe_sekolah);
          } else if (sekolahTujuan?.tipe_sekolah?.slug) {
            const slug = sekolahTujuan.tipe_sekolah.slug.toUpperCase();
            if (slug === 'TK') tipeSekolahId = 112;
            if (slug === 'RA') tipeSekolahId = 122;
          } else {
            // Cek dari nama sekolah
            const namaSekolah = sekolahTujuan?.nama?.toUpperCase() || '';
            if (namaSekolah.startsWith('TK ') || namaSekolah.includes(' TK ') || namaSekolah.endsWith(' TK')) {
              tipeSekolahId = 112;
            } else if (namaSekolah.startsWith('RA ') || namaSekolah.includes(' RA ') || namaSekolah.endsWith(' RA')) {
              tipeSekolahId = 122;
            }
          }

          // Hanya tampilkan TK (112) atau RA (122)
          return tipeSekolahId === 112 || tipeSekolahId === 122;
        });

        console.log('Data setelah filter PAUD/TK:', {
          totalSebelum: filteredData.length,
          totalSetelah: paudFilteredData.length
        });

        setPendaftarList(paudFilteredData);
      }
      // Jika login sebagai bidang SD, filter lagi untuk hanya menampilkan data dengan sekolah asal TK/RA
      else if (userData?.id_grup_user === 5) {
        const sdFilteredData = filteredData.filter(item => {
          // Dapatkan id_tipe_sekolah dari sekolah asal
          let tipeSekolahAsalId = null;
          const sekolahAsal = item.raw?.sekolah_asal_data;

          // Cek apakah ada data sekolah asal
          if (sekolahAsal) {
            // Prioritas 1: id_tipe_sekolah dari sekolah_asal_data
            if (sekolahAsal.id_tipe_sekolah) {
              tipeSekolahAsalId = parseInt(sekolahAsal.id_tipe_sekolah);
            }
            // Prioritas 2: id_tipe_sekolah dari tipe_sekolah
            else if (sekolahAsal.tipe_sekolah?.id_tipe_sekolah) {
              tipeSekolahAsalId = parseInt(sekolahAsal.tipe_sekolah.id_tipe_sekolah);
            }
            // Prioritas 3: Cek dari slug
            else if (sekolahAsal.tipe_sekolah?.slug) {
              const slug = sekolahAsal.tipe_sekolah.slug.toUpperCase();
              if (slug === 'TK') tipeSekolahAsalId = 112;
              if (slug === 'RA') tipeSekolahAsalId = 122;
            }
            // Prioritas 4: Cek dari nama sekolah
            else {
              const namaSekolah = sekolahAsal.nama?.toUpperCase() || '';
              if (namaSekolah.startsWith('TK ') || namaSekolah.includes(' TK ') || namaSekolah.endsWith(' TK')) {
                tipeSekolahAsalId = 112;
              } else if (namaSekolah.startsWith('RA ') || namaSekolah.includes(' RA ') || namaSekolah.endsWith(' RA')) {
                tipeSekolahAsalId = 122;
              }
            }
          }
          // Jika tidak ada data sekolah_asal_data, cek dari id_tipe_sekolah_asal langsung
          else if (item.raw?.id_tipe_sekolah_asal) {
            tipeSekolahAsalId = parseInt(item.raw.id_tipe_sekolah_asal);
          }
          // Jika masih belum ada, cek dari nama sekolah asal (string)
          else if (item.raw?.sekolah_asal) {
            const namaSekolah = item.raw.sekolah_asal.toUpperCase();
            if (namaSekolah.startsWith('TK ') || namaSekolah.includes(' TK ') || namaSekolah.endsWith(' TK')) {
              tipeSekolahAsalId = 112;
            } else if (namaSekolah.startsWith('RA ') || namaSekolah.includes(' RA ') || namaSekolah.endsWith(' RA')) {
              tipeSekolahAsalId = 122;
            }
          }

          // Hanya tampilkan data dengan sekolah asal TK (112) atau RA (122)
          return tipeSekolahAsalId === 112 || tipeSekolahAsalId === 122;
        });

        console.log('Data setelah filter SD (sekolah asal TK/RA):', {
          totalSebelum: filteredData.length,
          totalSetelah: sdFilteredData.length
        });

        setPendaftarList(sdFilteredData);
      }
      // Jika login sebagai bidang SMP, filter lagi untuk menampilkan data dengan sekolah tujuan SMPN/SMPS/MTsN/MTsS dan sekolah asal SDN/SDS/MIN/MIS
      else if (userData?.id_grup_user === 6) {
        const smpFilteredData = filteredData.filter(item => {
          // Dapatkan id_tipe_sekolah dari sekolah tujuan
          let tipeSekolahTujuanId = null;
          const sekolahTujuan = item.raw?.sekolah_tujuan_data;

          // Cek apakah ada data sekolah tujuan
          if (sekolahTujuan) {
            // Prioritas 1: id_tipe_sekolah dari sekolah_tujuan_data
            if (sekolahTujuan.id_tipe_sekolah) {
              tipeSekolahTujuanId = parseInt(sekolahTujuan.id_tipe_sekolah);
            }
            // Prioritas 2: id_tipe_sekolah dari tipe_sekolah
            else if (sekolahTujuan.tipe_sekolah?.id_tipe_sekolah) {
              tipeSekolahTujuanId = parseInt(sekolahTujuan.tipe_sekolah.id_tipe_sekolah);
            }
            // Prioritas 3: Cek dari slug
            else if (sekolahTujuan.tipe_sekolah?.slug) {
              const slug = sekolahTujuan.tipe_sekolah.slug.toUpperCase();
              if (slug === 'SMPN') tipeSekolahTujuanId = 311;
              if (slug === 'SMPS') tipeSekolahTujuanId = 312;
              if (slug === 'MTSN') tipeSekolahTujuanId = 321;
              if (slug === 'MTSS') tipeSekolahTujuanId = 322;
            }
            // Prioritas 4: Cek dari nama sekolah
            else {
              const namaSekolah = sekolahTujuan.nama?.toUpperCase() || '';
              if (namaSekolah.includes('SMP N') || namaSekolah.includes('SMPN') || namaSekolah.includes('SMP NEGERI')) {
                tipeSekolahTujuanId = 311;
              } else if (namaSekolah.includes('SMP S') || namaSekolah.includes('SMPS') || namaSekolah.includes('SMP SWASTA')) {
                tipeSekolahTujuanId = 312;
              } else if (namaSekolah.includes('MTS N') || namaSekolah.includes('MTSN') || namaSekolah.includes('MADRASAH TSANAWIYAH NEGERI')) {
                tipeSekolahTujuanId = 321;
              } else if (namaSekolah.includes('MTS S') || namaSekolah.includes('MTSS') || namaSekolah.includes('MADRASAH TSANAWIYAH SWASTA')) {
                tipeSekolahTujuanId = 322;
              } else if (namaSekolah.includes('SMP') && !namaSekolah.includes('SMPS')) {
                // Asumsi SMP tanpa keterangan adalah SMP Negeri
                tipeSekolahTujuanId = 311;
              } else if (namaSekolah.includes('MTS') && !namaSekolah.includes('MTSS')) {
                // Asumsi MTS tanpa keterangan adalah MTS Negeri
                tipeSekolahTujuanId = 321;
              }
            }
          }

          // Jika tidak bisa menentukan tipe sekolah tujuan dari data, coba dari id_sekolah
          if (tipeSekolahTujuanId === null && sekolahTujuan?.id_sekolah) {
            const idSekolah = sekolahTujuan.id_sekolah.toString();
            if (idSekolah.length >= 2) {
              const kodeAwal = idSekolah.substring(0, 2);
              if (kodeAwal === '31') tipeSekolahTujuanId = 311; // SMPN
              if (kodeAwal === '32') tipeSekolahTujuanId = 321; // MTSN
            }
          }

          // Dapatkan id_tipe_sekolah dari sekolah asal
          let tipeSekolahAsalId = null;
          const sekolahAsal = item.raw?.sekolah_asal_data;

          // Cek apakah ada data sekolah asal
          if (sekolahAsal) {
            // Prioritas 1: id_tipe_sekolah dari sekolah_asal_data
            if (sekolahAsal.id_tipe_sekolah) {
              tipeSekolahAsalId = parseInt(sekolahAsal.id_tipe_sekolah);
            }
            // Prioritas 2: id_tipe_sekolah dari tipe_sekolah
            else if (sekolahAsal.tipe_sekolah?.id_tipe_sekolah) {
              tipeSekolahAsalId = parseInt(sekolahAsal.tipe_sekolah.id_tipe_sekolah);
            }
            // Prioritas 3: Cek dari slug
            else if (sekolahAsal.tipe_sekolah?.slug) {
              const slug = sekolahAsal.tipe_sekolah.slug.toUpperCase();
              if (slug === 'SDN') tipeSekolahAsalId = 211;
              if (slug === 'SDS') tipeSekolahAsalId = 212;
              if (slug === 'MIN') tipeSekolahAsalId = 221;
              if (slug === 'MIS') tipeSekolahAsalId = 222;
            }
            // Prioritas 4: Cek dari nama sekolah
            else {
              const namaSekolah = sekolahAsal.nama?.toUpperCase() || '';
              if (namaSekolah.includes('SD N') || namaSekolah.includes('SDN') || namaSekolah.includes('SD NEGERI')) {
                tipeSekolahAsalId = 211;
              } else if (namaSekolah.includes('SD S') || namaSekolah.includes('SDS') || namaSekolah.includes('SD SWASTA')) {
                tipeSekolahAsalId = 212;
              } else if (namaSekolah.includes('MI N') || namaSekolah.includes('MIN') || namaSekolah.includes('MADRASAH IBTIDAIYAH NEGERI')) {
                tipeSekolahAsalId = 221;
              } else if (namaSekolah.includes('MI S') || namaSekolah.includes('MIS') || namaSekolah.includes('MADRASAH IBTIDAIYAH SWASTA')) {
                tipeSekolahAsalId = 222;
              } else if (namaSekolah.includes('SD') && !namaSekolah.includes('SDS')) {
                // Asumsi SD tanpa keterangan adalah SD Negeri
                tipeSekolahAsalId = 211;
              } else if (namaSekolah.includes('MI') && !namaSekolah.includes('MIS')) {
                // Asumsi MI tanpa keterangan adalah MI Negeri
                tipeSekolahAsalId = 221;
              }
            }
          }
          // Jika tidak ada data sekolah_asal_data, cek dari id_tipe_sekolah_asal langsung
          else if (item.raw?.id_tipe_sekolah_asal) {
            tipeSekolahAsalId = parseInt(item.raw.id_tipe_sekolah_asal);
          }
          // Jika masih belum ada, cek dari nama sekolah asal (string)
          else if (item.raw?.sekolah_asal) {
            const namaSekolah = item.raw.sekolah_asal.toUpperCase();
            if (namaSekolah.includes('SD N') || namaSekolah.includes('SDN') || namaSekolah.includes('SD NEGERI')) {
              tipeSekolahAsalId = 211;
            } else if (namaSekolah.includes('SD S') || namaSekolah.includes('SDS') || namaSekolah.includes('SD SWASTA')) {
              tipeSekolahAsalId = 212;
            } else if (namaSekolah.includes('MI N') || namaSekolah.includes('MIN') || namaSekolah.includes('MADRASAH IBTIDAIYAH NEGERI')) {
              tipeSekolahAsalId = 221;
            } else if (namaSekolah.includes('MI S') || namaSekolah.includes('MIS') || namaSekolah.includes('MADRASAH IBTIDAIYAH SWASTA')) {
              tipeSekolahAsalId = 222;
            } else if (namaSekolah.includes('SD') && !namaSekolah.includes('SDS')) {
              // Asumsi SD tanpa keterangan adalah SD Negeri
              tipeSekolahAsalId = 211;
            } else if (namaSekolah.includes('MI') && !namaSekolah.includes('MIS')) {
              // Asumsi MI tanpa keterangan adalah MI Negeri
              tipeSekolahAsalId = 221;
            }
          }

          // Jika tidak bisa menentukan tipe sekolah asal dari data, coba dari id_sekolah
          if (tipeSekolahAsalId === null && sekolahAsal?.id_sekolah) {
            const idSekolah = sekolahAsal.id_sekolah.toString();
            if (idSekolah.length >= 2) {
              const kodeAwal = idSekolah.substring(0, 2);
              if (kodeAwal === '21') tipeSekolahAsalId = 211; // SDN
              if (kodeAwal === '22') tipeSekolahAsalId = 221; // MIN
            }
          }

          // Tambahkan logging untuk debugging
          console.log(`${item.nama || 'Unknown'}: Tipe Sekolah Tujuan=${tipeSekolahTujuanId}, Tipe Sekolah Asal=${tipeSekolahAsalId}`);

          // Cek sekolah tujuan (SMPN, SMPS, MTsN, MTsS)
          const validTujuan = tipeSekolahTujuanId === 311 || tipeSekolahTujuanId === 312 ||
            tipeSekolahTujuanId === 321 || tipeSekolahTujuanId === 322;

          // Cek sekolah asal (SDN, SDS, MIN, MIS)
          const validAsal = tipeSekolahAsalId === 211 || tipeSekolahAsalId === 212 ||
            tipeSekolahAsalId === 221 || tipeSekolahAsalId === 222;

          // Pastikan bukan sekolah asal TK/RA
          const isTKorRA = tipeSekolahAsalId === 112 || tipeSekolahAsalId === 122;

          // Pastikan bukan sekolah tujuan SD/MI
          const isSDorMI = tipeSekolahTujuanId === 211 || tipeSekolahTujuanId === 212 ||
            tipeSekolahTujuanId === 221 || tipeSekolahTujuanId === 222;

          // Jika terdeteksi sebagai TK/RA atau SD/MI, tolak data
          if (isTKorRA || isSDorMI) {
            console.log(`${item.nama || 'Unknown'}: Terdeteksi sebagai TK/RA atau SD/MI, DITOLAK`);
            return false;
          }

          // Jika salah satu tipe sekolah tidak terdeteksi, periksa lebih lanjut
          if (tipeSekolahTujuanId === null || tipeSekolahAsalId === null) {
            // Periksa nama sekolah untuk mendeteksi TK/RA atau SD/MI
            const namaTujuan = (sekolahTujuan?.nama || '').toUpperCase();
            const namaAsal = (sekolahAsal?.nama || item.raw?.sekolah_asal || '').toUpperCase();

            // Cek apakah sekolah asal adalah TK/RA
            if (namaAsal.includes('TK') || namaAsal.includes('RA') ||
              namaAsal.includes('TAMAN KANAK') || namaAsal.includes('RAUDLATUL')) {
              console.log(`${item.nama || 'Unknown'}: Nama sekolah asal mengandung TK/RA, DITOLAK`);
              return false;
            }

            // Cek apakah sekolah tujuan adalah SD/MI
            if (namaTujuan.includes('SD') || namaTujuan.includes('MI') ||
              namaTujuan.includes('SEKOLAH DASAR') || namaTujuan.includes('MADRASAH IBTIDAIYAH')) {
              console.log(`${item.nama || 'Unknown'}: Nama sekolah tujuan mengandung SD/MI, DITOLAK`);
              return false;
            }

            // Jika tidak terdeteksi sebagai TK/RA atau SD/MI, izinkan data
            console.log(`${item.nama || 'Unknown'}: Tidak dapat mendeteksi tipe sekolah dengan pasti, tetapi bukan TK/RA atau SD/MI, DIIZINKAN`);
            return true;
          }

          // Hanya tampilkan data yang memenuhi kedua kriteria
          return validTujuan && validAsal;
        });

        console.log('Data setelah filter SMP (sekolah tujuan SMPN/SMPS/MTsN/MTsS dan sekolah asal SDN/SDS/MIN/MIS):', {
          totalSebelum: filteredData.length,
          totalSetelah: smpFilteredData.length
        });

        setPendaftarList(smpFilteredData);
      }
      // Jika login sebagai bidang Kemenag, filter lagi untuk menampilkan data dengan sekolah tujuan RA, MIN, MIS, MTsN, MTsS
      else if (userData?.id_grup_user === 7) {
        const kemenagFilteredData = filteredData.filter(item => {
          // Dapatkan id_tipe_sekolah dari sekolah tujuan
          let tipeSekolahTujuanId = null;
          const sekolahTujuan = item.raw?.sekolah_tujuan_data;

          // Cek apakah ada data sekolah tujuan
          if (sekolahTujuan) {
            // Prioritas 1: id_tipe_sekolah dari sekolah_tujuan_data
            if (sekolahTujuan.id_tipe_sekolah) {
              tipeSekolahTujuanId = parseInt(sekolahTujuan.id_tipe_sekolah);
            }
            // Prioritas 2: id_tipe_sekolah dari tipe_sekolah
            else if (sekolahTujuan.tipe_sekolah?.id_tipe_sekolah) {
              tipeSekolahTujuanId = parseInt(sekolahTujuan.tipe_sekolah.id_tipe_sekolah);
            }
            // Prioritas 3: Cek dari slug
            else if (sekolahTujuan.tipe_sekolah?.slug) {
              const slug = sekolahTujuan.tipe_sekolah.slug.toUpperCase();
              if (slug === 'RA') tipeSekolahTujuanId = 122;
              if (slug === 'MIN') tipeSekolahTujuanId = 221;
              if (slug === 'MIS') tipeSekolahTujuanId = 222;
              if (slug === 'MTSN') tipeSekolahTujuanId = 321;
              if (slug === 'MTSS') tipeSekolahTujuanId = 322;
            }
            // Prioritas 4: Cek dari nama sekolah
            else {
              const namaSekolah = sekolahTujuan.nama?.toUpperCase() || '';
              if (namaSekolah.includes('RA ') || namaSekolah.includes(' RA ') || namaSekolah.includes('RAUDLATUL') || namaSekolah.includes('RAUDHATUL')) {
                tipeSekolahTujuanId = 122;
              } else if (namaSekolah.includes('MI N') || namaSekolah.includes('MIN') || namaSekolah.includes('MADRASAH IBTIDAIYAH NEGERI')) {
                tipeSekolahTujuanId = 221;
              } else if (namaSekolah.includes('MI S') || namaSekolah.includes('MIS') || namaSekolah.includes('MADRASAH IBTIDAIYAH SWASTA')) {
                tipeSekolahTujuanId = 222;
              } else if (namaSekolah.includes('MTS N') || namaSekolah.includes('MTSN') || namaSekolah.includes('MADRASAH TSANAWIYAH NEGERI')) {
                tipeSekolahTujuanId = 321;
              } else if (namaSekolah.includes('MTS S') || namaSekolah.includes('MTSS') || namaSekolah.includes('MADRASAH TSANAWIYAH SWASTA')) {
                tipeSekolahTujuanId = 322;
              } else if (namaSekolah.includes('MI') && !namaSekolah.includes('MIS')) {
                // Asumsi MI tanpa keterangan adalah MI Negeri
                tipeSekolahTujuanId = 221;
              } else if (namaSekolah.includes('MTS') && !namaSekolah.includes('MTSS')) {
                // Asumsi MTS tanpa keterangan adalah MTS Negeri
                tipeSekolahTujuanId = 321;
              }
            }
          }

          // Jika tidak bisa menentukan tipe sekolah tujuan dari data, coba dari id_sekolah
          if (tipeSekolahTujuanId === null && sekolahTujuan?.id_sekolah) {
            const idSekolah = sekolahTujuan.id_sekolah.toString();
            if (idSekolah.length >= 2) {
              const kodeAwal = idSekolah.substring(0, 2);
              if (kodeAwal === '12') tipeSekolahTujuanId = 122; // RA
              if (kodeAwal === '22') tipeSekolahTujuanId = 221; // MIN
              if (kodeAwal === '32') tipeSekolahTujuanId = 321; // MTSN
            }
          }

          // Tambahkan logging untuk debugging
          console.log(`${item.nama || 'Unknown'}: Tipe Sekolah Tujuan=${tipeSekolahTujuanId}`);

          // Cek sekolah tujuan (RA, MIN, MIS, MTsN, MTsS)
          const validTujuan = tipeSekolahTujuanId === 122 || // RA
            tipeSekolahTujuanId === 221 || tipeSekolahTujuanId === 222 || // MIN, MIS
            tipeSekolahTujuanId === 321 || tipeSekolahTujuanId === 322;   // MTsN, MTsS

          // Jika tipe sekolah tidak terdeteksi, periksa nama sekolah
          if (tipeSekolahTujuanId === null) {
            const namaTujuan = (sekolahTujuan?.nama || '').toUpperCase();

            // Cek apakah sekolah tujuan adalah RA, MI, atau MTs
            if (namaTujuan.includes('RA') || namaTujuan.includes('RAUDLATUL') || namaTujuan.includes('RAUDHATUL') ||
              namaTujuan.includes('MI') || namaTujuan.includes('MADRASAH IBTIDAIYAH') ||
              namaTujuan.includes('MTS') || namaTujuan.includes('MADRASAH TSANAWIYAH')) {
              console.log(`${item.nama || 'Unknown'}: Nama sekolah tujuan mengandung RA/MI/MTs, DIIZINKAN`);
              return true;
            }

            console.log(`${item.nama || 'Unknown'}: Tidak dapat mendeteksi tipe sekolah dengan pasti dan bukan sekolah Kemenag, DITOLAK`);
            return false;
          }

          // Hanya tampilkan data yang memenuhi kriteria sekolah tujuan Kemenag
          return validTujuan;
        });

        console.log('Data setelah filter Kemenag (sekolah tujuan RA, MIN, MIS, MTsN, MTsS):', {
          totalSebelum: filteredData.length,
          totalSetelah: kemenagFilteredData.length
        });

        setPendaftarList(kemenagFilteredData);
      } else {
        setPendaftarList(filteredData);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Gagal mengambil data pendaftar');
    } finally {
      setLoading(false);
    }
  }, [initialized, getHeaders, getJenjangParam, filterData, userData]);

  useEffect(() => {
    if (initialized) {
      fetchPendaftar();
    }
  }, [fetchPendaftar, initialized]);

  const toggleSidebar = () => setIsOpen(!isOpen);

  // Handler untuk perubahan tingkatan
  const handleChangeTingkatan = (value) => {
    setTingkatan(value);
    // Reset tableRef untuk menerapkan filter baru
    if (tableRef.current) {
      tableRef.current.resetPage();
    }
  };

  // Handler untuk perubahan jalur
  const handleChangeJalur = (value) => {
    setJalur(value);
    // Reset tableRef untuk menerapkan filter baru
    if (tableRef.current) {
      tableRef.current.resetPage();
    }
  };

  // Handler untuk perubahan tipe sekolah
  const handleChangeTipeSekolah = (value) => {
    setTipeSekolah(value);
    // Reset tableRef untuk menerapkan filter baru
    if (tableRef.current) {
      tableRef.current.resetPage();
    }
  };

  // Handler untuk perubahan sekolah tujuan
  const handleChangeSekolahTujuan = (value) => {
    setSekolahTujuan(value);
    // Reset tableRef untuk menerapkan filter baru
    if (tableRef.current) {
      tableRef.current.resetPage();
    }
  };

  const handleDownloadLaporan = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/pendaftaran/export/excel`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = `Laporan_PPDB_${moment().format('YYYY-MM-DD')}.xlsx`;
      link.click();
    } catch (error) {
      console.error('Error downloading:', error);
    }
  };

  const handleDownloadRekapitulasi = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/pendaftaran/export/excel`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = `Rekapitulasi_PPDB_${moment().format('YYYY-MM-DD')}.xlsx`;
      link.click();
    } catch (error) {
      console.error('Error downloading:', error);
    }
  };

  const handleTambahPendaftar = () => {
    setFormData({});
    formDialog.openAdd();
  };

  const handleEdit = (identifier) => {
    // Cari pendaftar berdasarkan identifier yang tepat sama
    const pendaftar = pendaftarList.find(item => item.identifier === identifier);

    if (pendaftar?.raw) {
      // Log untuk debugging
      console.log('Editing pendaftar with identifier:', identifier);
      console.log('Found pendaftar data:', pendaftar);

      // Ambil data mentah dari raw
      const formDataEdit = {
        id_pendaftaran: pendaftar.raw.id_pendaftaran,
        nik: pendaftar.raw.nik || '',
        nisn: pendaftar.raw.nisn,
        nama_siswa: pendaftar.raw.nama_siswa,
        tempat_lahir: pendaftar.raw.tempat_lahir,
        tanggal_lahir: pendaftar.raw.tanggal_lahir,
        id_jenis_kelamin: pendaftar.raw.id_jenis_kelamin?.toString(),
        nama_ayah: pendaftar.raw.nama_ayah || '',  // Tambah field nama ayah
        nama_ibu: pendaftar.raw.nama_ibu || '',    // Tambah field nama ibu
        // nama_orang_tua: pendaftar.raw.nama_orang_tua,  // Hapus field lama
        nomor_telepon: pendaftar.raw.nomor_telepon,
        id_provinsi: pendaftar.raw.id_provinsi,
        id_kabupaten_kota: pendaftar.raw.id_kabupaten_kota,
        id_kecamatan: pendaftar.raw.id_kecamatan,
        id_kelurahan: pendaftar.raw.id_kelurahan,
        alamat: pendaftar.raw.alamat,
        latitude: pendaftar.raw.latitude,
        longitude: pendaftar.raw.longitude,
        sekolah_asal: pendaftar.raw.sekolah_asal,
        pilihan_sekolah: pendaftar.raw.pilihan_sekolah,
        // Tambahkan field lain yang diperlukan
        id_sekolah_tujuan: pendaftar.raw.id_sekolah_tujuan,
        id_jalur_pendaftaran: pendaftar.raw.id_jalur_pendaftaran,
        tahun_lulus: pendaftar.raw.tahun_lulus,
        id_tipe_sekolah_asal: pendaftar.raw.id_tipe_sekolah_asal,
        id_sekolah_asal: pendaftar.raw.id_sekolah_asal,
        // Tentukan status isSekolahTidakTerdaftar berdasarkan data
        isSekolahTidakTerdaftar: pendaftar.raw.sekolah_asal && !pendaftar.raw.id_sekolah_asal
      };

      // Jika sekolah tidak terdaftar, isi field nama_sekolah_manual
      if (formDataEdit.isSekolahTidakTerdaftar && formDataEdit.sekolah_asal) {
        // Coba ekstrak tipe sekolah dari sekolah_asal (jika formatnya "TK Nama" atau "SD Nama")
        const match = formDataEdit.sekolah_asal.match(/^(TK|SD)\s+(.+)$/);
        if (match) {
          formDataEdit.tipe_sekolah_manual = match[1];
          formDataEdit.nama_sekolah_manual = match[2];
        } else {
          formDataEdit.nama_sekolah_manual = formDataEdit.sekolah_asal;
        }
      }

      setFormData(formDataEdit);
      formDialog.openEdit();
    } else {
      toast.error('Data pendaftar tidak ditemukan');
    }
  };

  const handleDelete = (identifier, rawData) => {
    try {
      // Gunakan data yang sudah ada dari parameter, tidak perlu mencari lagi
      if (rawData?.id_pendaftaran) {
        console.log('Data yang akan dihapus:', rawData); // Debug

        setDeleteDialog({
          open: true,
          data: rawData // Gunakan data mentah yang berisi id_pendaftaran
        });
      } else {
        throw new Error('ID Pendaftaran tidak ditemukan');
      }
    } catch (error) {
      console.error('Error preparing delete:', error);
      toast.error('Gagal mempersiapkan penghapusan data: ' + error.message);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteDialog.data?.id_pendaftaran) {
      toast.error('ID Pendaftaran tidak valid');
      return;
    }

    try {
      setLoading(true);
      const headers = getHeaders();

      // Log request details
      console.log('Deleting pendaftaran with ID:', deleteDialog.data.id_pendaftaran);
      console.log('Request headers:', Object.fromEntries(headers.entries()));

      const response = await fetch(`${import.meta.env.VITE_API_URL}/pendaftaran/${deleteDialog.data.id_pendaftaran}`, {
        method: 'DELETE',
        headers: headers,
        credentials: 'include'
      });

      // Log response status
      console.log('Response status:', response.status);

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      if (response.status === 404) {
        throw new Error('Data pendaftaran tidak ditemukan');
      }

      // Try to parse response as text first
      const responseText = await response.text();
      console.log('Raw response:', responseText);

      let responseData;
      try {
        responseData = JSON.parse(responseText);
      } catch (e) {
        console.error('Failed to parse response as JSON:', e);
        throw new Error('Format response dari server tidak valid');
      }

      if (!response.ok) {
        console.error('Error response details:', {
          status: response.status,
          statusText: response.statusText,
          data: responseData
        });

        // Cek apakah ada detail validasi error
        if (responseData.errors && Array.isArray(responseData.errors)) {
          const errorMessages = responseData.errors.map(err => {
            console.log('Validation error:', err);
            return err.msg || err.message || JSON.stringify(err);
          }).join(', ');

          toast.error(`Validasi gagal: ${errorMessages}`);
        } else {
          throw new Error(responseData.message || 'Terjadi kesalahan saat menghapus data');
        }

        setLoading(false);
        return;
      }

      // Jika berhasil
      toast.success(responseData.message || 'Data berhasil dihapus');
      setDeleteDialog({ open: false, data: null });

      // Update state secara langsung tanpa fetch ulang
      setPendaftarList(prevList =>
        prevList.filter(item => item.id_pendaftaran !== deleteDialog.data.id_pendaftaran)
      );

    } catch (error) {
      console.error('Error deleting pendaftar:', error);
      console.error('Error details:', {
        name: error.name,
        message: error.message,
        stack: error.stack
      });

      // Handle specific error messages
      let errorMessage = 'Gagal menghapus data';

      if (error.message.includes('not found') || error.message.includes('tidak ditemukan')) {
        errorMessage = 'Data pendaftaran tidak ditemukan';
      } else if (error.message.includes('foreign key') || error.message.includes('constraint')) {
        errorMessage = 'Data tidak dapat dihapus karena masih terkait dengan data lain';
      } else if (error.message.includes('Format response')) {
        errorMessage = 'Terjadi kesalahan pada server';
      } else if (error.message) {
        errorMessage = error.message;
      }

      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };


  const handleCancelDelete = () => {
    setDeleteDialog({ open: false, data: null });
  };

  // Fungsi untuk menangani klik pada kolom
  const handleColumnClick = (type, student) => {
    setDetailType(type); // Set tipe detail yang akan ditampilkan
    setSelectedStudent(student);
    setShowDetailDialog(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    console.log("Form data sebelum validasi:", formData); // Debugging awal

    try {
      // Flag untuk mengaktifkan/menonaktifkan validasi
      const validationEnabled = true; // Anda bisa mengubah ini menjadi false untuk menonaktifkan validasi

      if (validationEnabled) {
        console.log("Validasi dijalankan");

        // Validasi data dasar
        const requiredFields = [
          { field: 'nama_siswa', label: 'Nama Siswa' },
          { field: 'tempat_lahir', label: 'Tempat Lahir' },
          { field: 'tanggal_lahir', label: 'Tanggal Lahir' },
          { field: 'id_jenis_kelamin', label: 'Jenis Kelamin' },
          { field: 'alamat', label: 'Alamat' },
          { field: 'nomor_telepon', label: 'Nomor Telepon' },
          { field: 'id_provinsi', label: 'Provinsi' },
          { field: 'id_kabupaten_kota', label: 'Kabupaten/Kota' },
          { field: 'id_kecamatan', label: 'Kecamatan' },
          { field: 'id_kelurahan', label: 'Kelurahan' },
          // { field: 'id_jalur_pendaftaran', label: 'Jalur Pendaftaran' },
          { field: 'id_sekolah_tujuan', label: 'Sekolah Tujuan' } // Pastikan validasi untuk sekolah tujuan
        ];

        // Tambahkan validasi untuk sekolah asal dan tahun lulus jika bukan PAUD/TK
        if (userData?.id_grup_user !== 4) {
          // requiredFields.push(
          //   { field: 'tahun_lulus', label: 'Tahun Lulus' }
          // );

          // Validasi sekolah asal - dikomentari untuk saat ini
          // if (formData.isSekolahTidakTerdaftar) {
          //   requiredFields.push(
          //     { field: 'nama_sekolah_manual', label: 'Nama Sekolah Asal' },
          //     { field: 'tipe_sekolah_manual', label: 'Tipe Sekolah Asal' }
          //   );
          // } else {
          //   requiredFields.push(
          //     { field: 'id_sekolah_asal', label: 'Sekolah Asal' },
          //     { field: 'id_tipe_sekolah_asal', label: 'Tipe Sekolah Asal' }
          //   );
          // }
        }

        // Validasi field yang wajib diisi
        let hasValidationErrors = false;
        for (const { field, label } of requiredFields) {
          // Penanganan khusus untuk array id_sekolah_tujuan
          if (field === 'id_sekolah_tujuan') {
            // Cek apakah ada setidaknya satu sekolah tujuan
            if (!formData[field] || !Array.isArray(formData[field]) || formData[field].length === 0) {
              console.error(`Validasi gagal: ${label} wajib diisi`);
              toast.error(`${label} wajib diisi (minimal pilih satu sekolah)`);
              hasValidationErrors = true;
            }
          } else if (!formData[field]) {
            console.error(`Validasi gagal: ${label} wajib diisi`);
            toast.error(`${label} wajib diisi`);
            hasValidationErrors = true;
          }
        }

        // Validasi field numerik
        const numericFields = [
          { field: 'id_jenis_kelamin', label: 'Jenis Kelamin' },
          { field: 'id_provinsi', label: 'Provinsi' },
          { field: 'id_kabupaten_kota', label: 'Kabupaten/Kota' },
          { field: 'id_kecamatan', label: 'Kecamatan' },
          { field: 'id_kelurahan', label: 'Kelurahan' }
          // id_sekolah_tujuan dihapus dari sini karena sekarang berbentuk array
        ];

        // Tambahkan validasi untuk field numerik sekolah asal jika bukan PAUD/TK dan bukan sekolah tidak terdaftar
        if (userData?.id_grup_user !== 4 && !formData.isSekolahTidakTerdaftar) {
          numericFields.push({ field: 'id_sekolah_asal', label: 'Sekolah Asal' });
        }

        for (const { field, label } of numericFields) {
          if (formData[field] && isNaN(parseInt(formData[field]))) {
            console.error(`Validasi gagal: ${label} harus berupa angka`);
            toast.error(`${label} harus berupa angka`);
            hasValidationErrors = true;
          }
        }

        // Validasi untuk array id_sekolah_tujuan - pastikan isinya adalah angka
        if (formData.id_sekolah_tujuan && Array.isArray(formData.id_sekolah_tujuan)) {
          for (let i = 0; i < formData.id_sekolah_tujuan.length; i++) {
            const value = formData.id_sekolah_tujuan[i];
            if (value && isNaN(parseInt(value))) {
              console.error(`Validasi gagal: Sekolah Tujuan #${i + 1} harus berupa angka`);
              toast.error(`Sekolah Tujuan #${i + 1} harus berupa angka`);
              hasValidationErrors = true;
            }
          }
        }

        // Jika ada error validasi, hentikan proses submit
        if (hasValidationErrors) {
          console.log("Validasi gagal, proses submit dihentikan");
          setLoading(false);
          return;
        }
      }

      console.log("Validasi berhasil, lanjut ke proses submit");
      console.log("formData to sent", formData);

      // Siapkan data yang akan dikirim dengan format yang sesuai dengan API
      const dataToSend = {
        // Data pribadi dasar yang wajib
        nisn: formData.nisn || `TEMP-${Date.now()}`, // Pastikan NISN selalu unik
        nama_siswa: formData.nama_siswa || '',
        tempat_lahir: formData.tempat_lahir || '',
        tanggal_lahir: formData.tanggal_lahir || '',
        alamat: formData.alamat || '',
        nomor_telepon: formData.nomor_telepon || '',
        id_jenis_kelamin: parseInt(formData.id_jenis_kelamin),

        // Data wilayah
        id_provinsi: parseInt(formData.id_provinsi),
        id_kabupaten_kota: parseInt(formData.id_kabupaten_kota),
        id_kecamatan: parseInt(formData.id_kecamatan),
        id_kelurahan: parseInt(formData.id_kelurahan),

        // Data sekolah tujuan - pastikan array memiliki data
        id_sekolah_tujuan_1: formData.id_sekolah_tujuan && formData.id_sekolah_tujuan[0] ? parseInt(formData.id_sekolah_tujuan[0]) : null,
        id_sekolah_tujuan_2: formData.id_sekolah_tujuan && formData.id_sekolah_tujuan[1] ? parseInt(formData.id_sekolah_tujuan[1]) : null,
        id_sekolah_tujuan_3: formData.id_sekolah_tujuan && formData.id_sekolah_tujuan[2] ? parseInt(formData.id_sekolah_tujuan[2]) : null,

        // Data jarak sekolah
        jarak_sekolah_tujuan_1: formData.jarak_sekolah_tujuan && formData.jarak_sekolah_tujuan[0] ? parseFloat(formData.jarak_sekolah_tujuan[0]) : null,
        jarak_sekolah_tujuan_2: formData.jarak_sekolah_tujuan && formData.jarak_sekolah_tujuan[1] ? parseFloat(formData.jarak_sekolah_tujuan[1]) : null,
        jarak_sekolah_tujuan_3: formData.jarak_sekolah_tujuan && formData.jarak_sekolah_tujuan[2] ? parseFloat(formData.jarak_sekolah_tujuan[2]) : null,

        // Data koordinat
        latitude: formData.latitude ? parseFloat(formData.latitude) : 0,
        longitude: formData.longitude ? parseFloat(formData.longitude) : 0,
        jarak: formData.jarak ? parseFloat(formData.jarak) : 0,

        // Data sekolah asal
        id_tipe_sekolah_asal: formData.id_tipe_sekolah_asal ? parseInt(formData.id_tipe_sekolah_asal) : null,
        id_sekolah_asal: formData.id_sekolah_asal ? parseInt(formData.id_sekolah_asal) : null,
        sekolah_asal: formData.sekolah_asal ? formData.sekolah_asal.trim() : null,
        tahun_lulus: formData.tahun_lulus ? parseInt(formData.tahun_lulus) : null,

        // Jalur pendaftaran
        id_jalur_pendaftaran: (() => {
          if (!formData.jalur_pendaftaran) return null;

          const jalurMap = {
            'domisili': 1,
            'prestasi': 2,
            'mutasi': 3,
            'afirmasi': 4,
            'reguler': 5
          };

          return jalurMap[formData.jalur_pendaftaran] || null;
        })(),

        sesuai_titik_dapodik: 1,

        // Data orang tua - selalu sertakan meskipun kosong
        nama_ayah: formData.nama_ayah || '',
        nama_ibu: formData.nama_ibu || '',

        // Data identitas - selalu sertakan meskipun kosong
        no_kk: formData.no_kk || '',
        nik: formData.nik || '',

        // Flag
        is_sesuai_titik_dapodik: formData.is_sesuai_titik_dapodik === true,

        // Tambahkan username untuk autentikasi - buat username yang lebih unik
        username: `user_${formData.nisn || ''}_${Date.now()}_${Math.floor(Math.random() * 10000)}`
      };

      // Tambahkan data sekolah asal jika sekolah tidak terdaftar
      if (formData.isSekolahTidakTerdaftar && formData.nama_sekolah_manual) {
        // Jika sekolah tidak terdaftar, gunakan input manual
        dataToSend.sekolah_asal = formData.nama_sekolah_manual.trim();

        // Mapping tipe sekolah manual ke id_tipe_sekolah_asal
        const tipeMapping = {
          'TK': 112,
          'RA': 122,
          'SDN': 211,
          'SDS': 212,
          'MIN': 221,
          'MIS': 222
        };

        if (formData.tipe_sekolah_manual && tipeMapping[formData.tipe_sekolah_manual]) {
          dataToSend.id_tipe_sekolah_asal = tipeMapping[formData.tipe_sekolah_manual];
        } else {
          // Default ke TK jika tidak ada pilihan
          dataToSend.id_tipe_sekolah_asal = 112;
        }
      } else if (formData.id_tipe_sekolah_asal) {
        // Mapping id_tipe_sekolah_asal
        const tipeMapping = {
          'TK': 112,
          'RA': 122,
          'SDN': 211,
          'SDS': 212,
          'MIN': 221,
          'MIS': 222
        };

        // Jika id_tipe_sekolah_asal adalah string (seperti 'TK', 'RA', dll)
        if (tipeMapping[formData.id_tipe_sekolah_asal]) {
          dataToSend.id_tipe_sekolah_asal = tipeMapping[formData.id_tipe_sekolah_asal];
        }
        // Jika id_tipe_sekolah_asal adalah angka dalam string (seperti '112', '122', dll)
        else if (['112', '122', '211', '212', '221', '222'].includes(formData.id_tipe_sekolah_asal)) {
          dataToSend.id_tipe_sekolah_asal = parseInt(formData.id_tipe_sekolah_asal);
        }
        // Default ke TK jika user adalah admin PAUD/TK
        else if (userData?.id_grup_user === 4) {
          dataToSend.id_tipe_sekolah_asal = 112; // Default ke TK
        }
      }

      // Tambahkan tahun_lulus jika bukan PAUD/TK atau jika sudah diisi
      if (userData?.id_grup_user !== 4 || formData.tahun_lulus) {
        if (formData.tahun_lulus) {
          dataToSend.tahun_lulus = parseInt(formData.tahun_lulus);
        } else {
          // Default ke tahun sekarang jika tidak diisi
          dataToSend.tahun_lulus = new Date().getFullYear();
        }
      }

      console.log('Sending data:', dataToSend); // Debug

      // Tentukan URL berdasarkan mode (add/edit)
      const url = formDialog.mode === 'add'
        ? `${import.meta.env.VITE_API_URL}/pendaftaran/create-without-nik`
        : `${import.meta.env.VITE_API_URL}/pendaftaran/update-without-nik/${formData.id_pendaftaran}`;

      console.log('Submit URL:', url);

      try {
        // Kirim data ke server menggunakan fetch API
        const response = await fetch(url, {
          method: formDialog.mode === 'add' ? 'POST' : 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${userData?.token}`
          },
          credentials: 'include',
          body: JSON.stringify(dataToSend)
        });

        console.log('Response status:', response.status);
        console.log('Response statusText:', response.statusText);

        // Parse respons JSON
        let responseData;
        try {
          responseData = await response.json();
          console.log('Server response:', responseData);
        } catch (e) {
          console.error('Error parsing response:', e);
          responseData = { message: 'Terjadi kesalahan saat memproses respons dari server' };
        }

        // Cek status respons
        if (response.status === 401) {
          console.error('Unauthorized error - Token mungkin tidak valid');
          handleUnauthorized();
          setLoading(false);
          return;
        }

        // Cek apakah respons berhasil
        if (!response.ok) {
          console.error('Error response details:', {
            status: response.status,
            statusText: response.statusText,
            data: responseData
          });

          // Cek apakah ada detail validasi error
          if (responseData.errors && Array.isArray(responseData.errors)) {
            const errorMessages = responseData.errors.map(err => {
              console.log('Validation error:', err);
              return err.msg || err.message || JSON.stringify(err);
            }).join(', ');

            toast.error(`Validasi gagal: ${errorMessages}`);
          } else if (responseData.message) {
            toast.error(responseData.message);
          } else {
            toast.error('Terjadi kesalahan saat menyimpan data');
          }

          setLoading(false);
          return;
        }

        // Jika berhasil
        console.log('Submit berhasil');
        toast.success(responseData.message || 'Data berhasil disimpan');
        formDialog.close(); // Tutup form dialog
        fetchPendaftar(); // Refresh data tabel
      } catch (error) {
        console.error('Error saving data:', error);
        toast.error(error.message || 'Gagal menyimpan data');
        setLoading(false);
      }
    } catch (error) {
      console.error('Error in handleSubmit function:', error);
      toast.error(error.message || 'Terjadi kesalahan pada aplikasi');
      setLoading(false);
    } finally {
      // Pastikan loading state diatur menjadi false pada akhir proses
      setLoading(false);
    }
  };

  const handleFormChange = (newData) => {
    setFormData(newData);
  };

  // Fungsi untuk mendapatkan opsi tingkatan berdasarkan grup user
  const getTingkatanOptions = useCallback(() => {
    if (!userData) {
      return schoolCategories;
    }

    const idGrupUser = userData.id_grup_user;

    // SuperAdmin Dinas - semua opsi
    if (idGrupUser === 1) {
      return schoolCategories;
    }

    // Admin Bidang PAUD/TK
    else if (idGrupUser === 4) {
      const filteredCategories = {};
      filteredCategories.SEMUA = { label: 'Semua TK/RA', ids: [112, 122] };
      filteredCategories.TK = schoolCategories.TK;
      filteredCategories.RA = schoolCategories.RA;
      return filteredCategories;
    }

    // Admin Bidang SD
    else if (idGrupUser === 5) {
      const filteredCategories = {};
      filteredCategories.SEMUA = { label: 'Semua SD/MI', ids: [211, 212, 221, 222] };
      filteredCategories.SD = schoolCategories.SD;
      filteredCategories.SDS = schoolCategories.SDS;
      filteredCategories.MI = schoolCategories.MI;
      filteredCategories.MIS = schoolCategories.MIS;
      return filteredCategories;
    }

    // Admin Bidang SMP
    else if (idGrupUser === 6) {
      const filteredCategories = {};
      filteredCategories.SEMUA = { label: 'Semua SMP/MTS', ids: [311, 312, 321, 322] };
      filteredCategories.SMP = schoolCategories.SMP;
      filteredCategories.SMPS = schoolCategories.SMPS;
      filteredCategories.MTS = schoolCategories.MTS;
      filteredCategories.MTSS = schoolCategories.MTSS;
      return filteredCategories;
    }

    // Admin Bidang Kemenag
    else if (idGrupUser === 7) {
      const filteredCategories = {};
      filteredCategories.SEMUA = { label: 'Semua RA/MI/MTS', ids: [122, 221, 222, 321, 322] };
      filteredCategories.RA = schoolCategories.RA;
      filteredCategories.MI = schoolCategories.MI;
      filteredCategories.MIS = schoolCategories.MIS;
      filteredCategories.MTS = schoolCategories.MTS;
      filteredCategories.MTSS = schoolCategories.MTSS;
      return filteredCategories;
    }

    return schoolCategories;
  }, [userData]);

  // Data untuk filter
  const schoolCategories = {
    SEMUA: { label: 'Semua Tingkatan', ids: [112, 122, 211, 212, 221, 222, 311, 312, 321, 322] },
    TK: { label: 'TK', ids: [112] },
    RA: { label: 'RA', ids: [122] },
    SD: { label: 'SD Negeri', ids: [211, 212] },
    SDS: { label: 'SD Swasta', ids: [212] },
    MI: { label: 'MI Negeri', ids: [221, 222] },
    MIS: { label: 'MI Swasta', ids: [222] },
    SMP: { label: 'SMP Negeri', ids: [311, 312] },
    SMPS: { label: 'SMP Swasta', ids: [312] },
    MTS: { label: 'MTS Negeri', ids: [321, 322] },
    MTSS: { label: 'MTS Swasta', ids: [322] }
  };

  const jalurOptions = [
    { value: 'semuaJalurPendaftaran', label: 'Semua Jalur' },
    { value: '1', label: 'Zonasi' },
    { value: '2', label: 'Prestasi' },
    { value: '3', label: 'Pindahan' },
    { value: '4', label: 'Afirmasi' },
    { value: '5', label: 'Reguler' }
  ];

  // Opsi untuk dropdown tipe sekolah
  const tipeSekolahOptions = [
    { value: 'semua', label: 'Semua Tipe Sekolah' },
    { value: 'tk', label: 'TK' },
    { value: 'ra', label: 'RA' },
    { value: 'ra', label: 'SDN' },
    { value: 'ra', label: 'SDS' },
    { value: 'ra', label: 'MIN' },
    { value: 'ra', label: 'MIS' },
    { value: 'ra', label: 'SMPN' },
    { value: 'ra', label: 'SMPS' },
    { value: 'ra', label: 'MTSN' },
    { value: 'ra', label: 'MTSS' },
  ];

  // Opsi untuk dropdown sekolah tujuan
  const sekolahTujuanOptions = [
    { value: 'semua', label: 'Semua Sekolah' },
    { value: 'tk1', label: 'TK Negeri 1' },
    { value: 'tk2', label: 'TK Swasta 2' },
    { value: 'ra1', label: 'RA 1' }
  ];

  // Ambil tingkatan options berdasarkan role
  const availableTingkatanOptions = getTingkatanOptions();

  // Komponen untuk menampilkan detail dokumen
  const DokumenDetail = ({ dokumen }) => {
    // Pastikan dokumen tidak undefined atau null
    const dokumenData = dokumen || {};

    const requiredDocs = {
      // Format: key dalam komponen: [label, key dalam API]
      foto: ['Pas Foto Terbaru Berwarna 4x6'],
      akta: ['Akta Kelahiran'],
      kk: ['Kartu Keluarga'],
      kia: ['Kartu Identitas Anak'],
      skhun: ['SKHUN'],
      skdomisili: ['Surat Keterangan Domisili'],
      sptjn_pendaftar: ['Surat Pernyataan Tidak Ada Pendaftar'],
      ijazah: ['Ijazah'],
      bukti_pendukung_afirmasi: ['Bukti Pendukung Afirmasi'],
      bukti_pendukung_mutasi: ['Bukti Pendukung Mutasi'],
      keterangan_disabilitas: ['Keterangan Disabilitas'],
    };

    // Fungsi untuk mendapatkan base URL
    const getBaseUrl = () => {
      return import.meta.env.VITE_API_URL || '';
    };

    return (
      <div className="p-4">
        <h3 className="text-lg font-semibold mb-4">Status Dokumen</h3>
        <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-2">
          {Object.entries(requiredDocs).map(([key, label]) => (
            <div key={key} className="flex justify-between items-center border-b pb-2">
              <span className="font-medium">{label}</span>
              <div className="flex items-center gap-2">
                <span className={`px-2 py-1 rounded ${dokumenData[key] ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                  {dokumenData[key] ? 'Lengkap' : 'Belum Lengkap'}
                </span>
                {dokumenData[key] && (
                  <div className="flex gap-2">
                    <a
                      href={`${getBaseUrl()}/content/uploads/pendaftaran/${key}/${dokumenData[key]}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800"
                      title="Lihat Berkas"
                    >
                      <FaFileAlt />
                    </a>
                    <a
                      href={`${getBaseUrl()}/pendaftaran/download-file/${dokumen.id_pendaftaran}/${key}`}
                      download
                      className="inline-flex items-center px-2 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg shadow transition duration-200"
                      title="Download Berkas"
                    >
                      <FiDownload className="w-4 h-4" />
                    </a>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const columns = [
    {
      key: 'identifier',
      label: 'NIK',
      render: (value, data) => {
        // Hanya tampilkan NIK jika ada
        return data.nik || '-';
      }
    },
    { key: 'nama', label: 'Nama' },
    // { key: 'nama_ayah', label: 'Nama Ayah' },
    // { key: 'nama_ibu', label: 'Nama Ibu' },
    {
      key: 'tempat_tanggal_lahir',
      label: 'Tempat, Tanggal Lahir'
    },
    { key: 'sekolah_asal', label: 'Sekolah Asal' },
    {
      key: 'sekolah_tujuan',
      label: 'Sekolah Tujuan',
      render: (value, data) => {
        // Menggunakan data raw yang berisi data asli dari API
        const raw = data.raw || {};
        return (
          <div className="flex flex-col space-y-1">
            <div>1. {raw.sekolah_tujuan_1_nama || data.sekolah_tujuan_1 || '-'}</div>
            <div>2. {raw.sekolah_tujuan_2_nama || data.sekolah_tujuan_2 || '-'}</div>
            <div>3. {raw.sekolah_tujuan_3_nama || data.sekolah_tujuan_3 || '-'}</div>
          </div>
        );
      }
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
      key: 'sesuai_titik_dapodik',
      label: 'Sesuai Titik Dapodik',
      render: (value) => (
        <div className="flex justify-center">
          {value && (
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
              <path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm13.36-1.814a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clipRule="evenodd" />
            </svg>
          )}
        </div>
      )
    },
    {
      key: 'action',
      label: 'Aksi',
      render: (_, data) => (
        <div className="flex gap-2">
          <EditButton
            size="sm"
            className="bg-blue-500"
            onClick={() => handleEdit(data.identifier)}
          >
            Edit
          </EditButton>
          <DeleteButton
            size="sm"
            className="bg-red-500"
            onClick={() => handleDelete(data.identifier, data.raw)}
          >
            Hapus
          </DeleteButton>
        </div>
      )
    }
  ];

  return (
    <SuperAdminGuard>
      <div className="min-h-screen flex flex-col bg-[#EBEBEB]">
        <div className="fixed top-0 w-full z-50">
          <SuperAdminHeader isOpen={isOpen} toggleSidebar={toggleSidebar} />
        </div>

        <div className="flex flex-1 pt-[60px]">
          <div className="fixed left-0 h-[calc(100vh-73px)] z-40">
            <SuperAdminSidebar isOpen={isOpen} toggleSidebar={toggleSidebar} isMobile={isMobile} />
          </div>

          <div className={`flex-1 ${isOpen ? 'md:ml-64' : ''}`}>
            <div className="p-2 sm:p-4">
              <Card className="h-full w-[calc(100vw-16px)] sm:w-full overflow-x-auto shadow-lg">
                <div className="p-2 sm:p-4">
                  <div className="mb-4 sm:mb-8 flex flex-col gap-4">
                    <Typography variant="h5" color="blue-gray" className="text-lg sm:text-xl">
                      DATA PENDAFTAR SPMB
                    </Typography>

                    <div className="flex flex-row gap-2 items-center justify-between">
                      <div className="flex flex-row gap-2 items-center">
                        {/* <div className="w-[200px]">
                          <Select
                            value={tipeSekolah}
                            onChange={handleChangeTipeSekolah}
                            label="Pilih Jenis Sekolah"
                            className="w-full"
                            size="md"
                            containerProps={{ className: "min-w-[200px]" }}
                          >
                            {tipeSekolahOptions.map(option => (
                              <Option key={option.value} value={option.value}>
                                {option.label}
                              </Option>
                            ))}
                          </Select>
                        </div>

                        <div className="w-[200px]">
                          <Select
                            value={sekolahTujuan}
                            onChange={handleChangeSekolahTujuan}
                            label="Sekolah Tujuan"
                            className="w-full"
                            size="md"
                            containerProps={{ className: "min-w-[200px]" }}
                          >
                            {sekolahTujuanOptions.map(option => (
                              <Option key={option.value} value={option.value}>
                                {option.label}
                              </Option>
                            ))}
                          </Select>
                        </div> */}
                      </div>

                      <div className="flex flex-row items-center gap-2">
                        <DownloadButton onClick={handleDownloadLaporan}>
                          <i className="fas fa-download mr-2"></i>
                          Laporan Data Pendaftar
                        </DownloadButton>
                        <DownloadButton onClick={handleDownloadRekapitulasi}>
                          <i className="fas fa-download mr-2"></i>
                          Download Rekapitulasi SPMB
                        </DownloadButton>
                        <AddButton onClick={handleTambahPendaftar}>
                          <i className="fas fa-plus mr-2"></i>
                          Tambah Pendaftar Non KK
                        </AddButton>
                      </div>
                    </div>
                  </div>

                  {loading ? (
                    <div className="flex justify-center items-center p-4">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                    </div>
                  ) : (
                    <Table
                      ref={tableRef}
                      data={pendaftarList}
                      columns={columns}
                      searchable={true}
                      pagination={true}
                      perPage={20}
                      className="[&_tbody_tr:nth-child(odd)]:bg-white [&_tbody_tr:nth-child(even)]:bg-blue-gray-50/50"
                    />
                  )}
                </div>
              </Card>
            </div>
            <SuperAdminFooter />
          </div>
        </div>

        <FormDialog
          open={formDialog.isOpen}
          onClose={formDialog.close}
          title={formDialog.mode === 'add' ? "Tambah Pendaftar Non KK" : "Edit Pendaftar Non KK"}
          onSubmit={handleSubmit}
          loading={loading}
          size="xl"
        >
          <PendaftarForm
            formData={formData}
            onChange={handleFormChange}
            isEditMode={formDialog.mode === 'edit'}
          />
        </FormDialog>

        <DeleteDialog
          open={deleteDialog.open}
          onClose={handleCancelDelete}
          onConfirm={handleConfirmDelete}
          loading={loading}
          title="Hapus Pendaftar"
          message={`Apakah Anda yakin ingin menghapus data pendaftar ${deleteDialog.data?.nik ? `dengan NIK: ${deleteDialog.data.nik}` : `dengan NISN: ${deleteDialog.data?.nisn || ''}`} (${deleteDialog.data?.nama_siswa || ''})?`}
        />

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
            {/* {detailType === 'nilai' && selectedStudent && (
              <NilaiDetail nilai={{ ...selectedStudent.detail_nilai, id_user: selectedStudent.id_user }} />
            )}
            {detailType === 'nilaiTambahan' && selectedStudent && (
              <NilaiTambahan nilai={{ ...selectedStudent.detail_nilai, id_user: selectedStudent.id_user }} />
            )} */}
            {detailType === 'dokumen' && selectedStudent && (
              <DokumenDetail dokumen={selectedStudent.detail_dokumen} />
            )}
          </div>
        </Dialog>
      </div>
    </SuperAdminGuard>
  );
};

export default DaftarPendaftar;