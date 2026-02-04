import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Card, Typography, Dialog } from "@material-tailwind/react";
import SuperAdminSidebar from '../../../components/common/superadmin/SuperAdminSidebar';
import SuperAdminHeader from '../../../components/common/superadmin/SuperAdminHeader';
import SuperAdminFooter from '../../../components/common/superadmin/SuperAdminFooter';
import Table from '../../../components/table/TableVariant/Table';
import { SuperAdminGuard } from '../../../utils/AuthGuard';
import toast from 'react-hot-toast';
import axios from 'axios';
import { FaTimes, FaMapMarkerAlt, FaCheckCircle, FaUpload } from 'react-icons/fa';
import Maps from '../../../components/element/Card/Maps';

const PerubahanTilok = () => {
    const [isOpen, setIsOpen] = useState(window.innerWidth >= 768);
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
    const [loading, setLoading] = useState(false);
    const [perubahanList, setPerubahanList] = useState([]);
    const tableRef = useRef(null);
    const [selectedLocation, setSelectedLocation] = useState(() => {
        const saved = localStorage.getItem('selectedMapLocation');
        return saved ? JSON.parse(saved) : null;
    });
    const [showMaps, setShowMaps] = useState(false);
    const [verifikasiLoading, setVerifikasiLoading] = useState({});
    const [showVerifikasiModal, setShowVerifikasiModal] = useState(false);
    const [selectedVerifikasiData, setSelectedVerifikasiData] = useState(null);
    const [lokasiLama, setLokasiLama] = useState(null);
    const [lokasiBaru, setLokasiBaru] = useState(null);
    const [isMapLoaded, setIsMapLoaded] = useState(false);
    const [buktiPendukung, setBuktiPendukung] = useState(null);
    const [markers, setMarkers] = useState([]); // State untuk menyimpan semua marker
    const [address, setAddress] = useState('');
    const [mapType, setMapType] = useState('roadmap');
    const [isLocating, setIsLocating] = useState(false);
    const [data, setData] = useState([]); // Mengubah data dari const menjadi state
    const [error, setError] = useState(null);
    const [idLokasiBaru, setIdLokasiBaru] = useState(null);
    const [isValid1, setIsValid1] = useState(null);
    const [isValid2, setIsValid2] = useState(null);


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

    // Fungsi untuk mendapatkan headers dengan token
    const getHeaders = (includeContentType = true) => {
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

            if (includeContentType) {
                headers.append('Content-Type', 'application/json');
            }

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

    const fetchData = async () => {
        try {
            setLoading(true);

            // Menggunakan fungsi getApiUrl untuk mendapatkan URL API yang konsisten
            const apiUrl = getApiUrl();
            if (!apiUrl) {
                throw new Error('URL API tidak ditemukan');
            }
            const headers = getHeaders();
            // Menggunakan endpoint data-pendaftar-zonasi yang menampilkan semua data (termasuk yang sudah diterima)
            const response = await fetch(`${apiUrl}/pendaftaran/data-pendaftar/tilok`, {
                method: 'GET',
                headers: headers,
                credentials: 'include'
            });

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
                // Parse koordinat dengan benar, pastikan hasilnya adalah number
                const latitude = item.latitude !== null ? parseFloat(item.latitude) : null;
                const longitude = item.longitude !== null ? parseFloat(item.longitude) : null;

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

                return {
                    id: item.id_pendaftaran, // Gunakan id_pendaftaran sebagai id utama
                    no_pendaftaran: item.no_pendaftaran,
                    nik: item.nik,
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
                    jarak: item.jarak_sekolah_tujuan || 0,
                    latitude,
                    longitude,
                    latitudeLokasiBaru,
                    longitudeLokasiBaru,
                    lastValidasi1,
                    lastValidasi2,
                    idLokasiBaru,
                    dok_kk: item.dok_kk,
                    sesuai_titik_dapodik: item.sesuai_titik_dapodik == 1 ? 'Dapodik' : '',
                    waktu: new Date(item.waktu_daftar).toLocaleString('id-ID'),
                    // Tambahkan detail dokumen untuk keperluan tampilan
                    detail_dokumen: item.dokumen || {},
                    // Tambahkan detail nilai untuk keperluan tampilan
                    detail_nilai: item.nilai_rapor || {},
                    status: item.is_diterima ? 1 : 0,
                    sekolah_tujuan_1: item.sekolah_tujuan_1_data?.nama || '-',
                    sekolah_tujuan_2: item.sekolah_tujuan_2_data?.nama || '-',
                    sekolah_tujuan_3: item.sekolah_tujuan_3_data?.nama || '-'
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

    useEffect(() => {
        console.log('API URL:', getApiUrl()); // Tambahkan ini untuk debugging
        console.log('Base URL:', getBaseUrl());
        fetchData();
    }, []);

    // Fungsi untuk handle toggle sidebar
    const toggleSidebar = () => {
        setIsOpen(!isOpen);
    };

    // Fungsi untuk handle resize window
    const handleResize = () => {
        const width = window.innerWidth;
        setIsMobile(width < 768);
        setIsOpen(width >= 768);
    };

    // Effect untuk handle resize window
    useEffect(() => {
        window.addEventListener('resize', handleResize);
        return () => {
            window.removeEventListener('resize', handleResize);
        };
    }, []);

    const clearSelectedLocation = () => {
        localStorage.removeItem('selectedMapLocation');
        setSelectedLocation(null);
    };

    // Fungsi untuk menangani upload bukti pendukung
    const handleUploadBukti = (e) => {
        const file = e.target.files[0];
        if (file) {
            setBuktiPendukung(file);
        }
    };

    // Fungsi untuk menangani verifikasi lokasi dari modal
    const handleSubmitVerifikasi = async () => {
        if (!selectedVerifikasiData) return;

        const id = selectedVerifikasiData.id;

        setVerifikasiLoading(prev => ({ ...prev, [id]: true }));

        try {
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

            const verifikasiData = {
                id_lokasi_baru: idLokasiBaru,
                bukti_pendukung: buktiPendukung,
                latitude_baru: lokasiBaru.latitude,
                longitude_baru: lokasiBaru.longitude,
                is_verified: true,
            };

            console.log('Mengirim data verifikasi:', verifikasiData);

            const response = await fetch(`${getApiUrl()}/pendaftaran/verifikasi-lokasi/validasi2/bydinas`, {
                method: 'PUT',
                headers: getHeaders(),
                body: JSON.stringify(verifikasiData),
                credentials: 'include' // hanya jika diperlukan oleh backend
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || 'Gagal memverifikasi lokasi');
            }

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

    const handleDownloadDocument = async (buktiDukung) => {
        try {

            // Buat URL download berdasarkan lokasi file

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

    // Definisi kolom untuk tabel
    const columns = [
        {
            key: 'nik',
            label: 'NIK',
            render: (value) => value || '-'
        },
        { key: 'nama', label: 'Nama' },
        { key: 'ttl', label: 'Tempat, Tanggal Lahir' },
        { key: 'asal_sekolah', label: 'Sekolah Asal' },
        {
            key: 'sekolah_tujuan',
            label: 'Sekolah Tujuan',
            render: (value, data) => {
                return (
                    <div className="flex flex-col space-y-1">
                        <div>1. {data.sekolah_tujuan_1 || '-'}</div>
                        <div>2. {data.sekolah_tujuan_2 || '-'}</div>
                        <div>3. {data.sekolah_tujuan_3 || '-'}</div>
                    </div>
                );
            }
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
                                className="p-2 text-white rounded hover:text-white bg-red-500 flex items-center mt-1"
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
            key: 'sesuai_titik_dapodik',
            label: 'Sesuai Titik Diperiksa',
            // render: (value) => (
            //     <div className="flex justify-center">
            //         {value && (
            //             <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
            //                 <path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm13.36-1.814a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clipRule="evenodd" />
            //             </svg>
            //         )}
            //     </div>
            // )
        },
        // {
        //     key: 'action',
        //     label: 'Aksi',
        //     render: () => (
        //         <div className="flex gap-2">
        //             <button className="px-2 py-1 bg-blue-500 text-white rounded text-xs">
        //                 Edit
        //             </button>
        //             <button className="px-2 py-1 bg-red-500 text-white rounded text-xs">
        //                 Hapus
        //             </button>
        //         </div>
        //     )
        // }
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
                                    <div className="mb-4 sm:mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                        <Typography variant="h5" color="blue-gray" className="text-lg sm:text-xl">
                                            DATA PENDAFTAR PERUBAHAN TILOK
                                        </Typography>
                                    </div>

                                    {loading ? (
                                        <div className="flex justify-center items-center p-4">
                                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                                        </div>
                                    ) : (
                                        <Table
                                            ref={tableRef}
                                            data={data}
                                            columns={columns}
                                            searchable={true}
                                            pagination={true}
                                            perPage={20}
                                            className="[&_tbody_tr:nth-child(odd)]:bg-white [&_tbody_tr:nth-child(even)]:bg-blue-gray-50/50"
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
                                </div>
                            </Card>
                        </div>
                        <SuperAdminFooter />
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
                                <div className="bg-green-50 p-2 font-medium">Titik Lokasi Baru</div>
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
                                            handleMapClick={handleMapClickBaru}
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
                                {(isValid1 == 1 && isValid2 == 0) && (
                                    <span className="text-sm text-green-600">proses validasi admin dispendik</span>
                                )}
                                {(isValid1 == 1 && isValid2 == 1) && (
                                    <span className="text-sm text-green-600">titik perubahan valid</span>
                                )}
                            </div>
                        </div>

                        {/* Tombol Verifikasi */}
                        {(isValid1 == 1 && isValid2 != 1) && (<div className="flex justify-end">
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
            </div>
        </SuperAdminGuard>
    );
};

export default PerubahanTilok;