import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Card, Input, Button, IconButton } from "@material-tailwind/react";
import Navbar from '../components/common/Navbar';
import Header from '../components/common/Header';
import Footer from '../components/common/Footer';
import LoadingSpinner from '../components/LoadingSpinner';
import { asset } from '../assets/asset';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/solid';
import axios from 'axios';

function DataPendaftar() {
  const [activeTab, setActiveTab] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pendaftarData, setPendaftarData] = useState({
    tk: [],
    sd: [],
    smp: []
  });

  // State untuk pagination dan pencarian
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(25);
  const [searchTerm, setSearchTerm] = useState('');
  const [pendaftaranData, setPendaftaranData] = useState([]);

  // Fungsi untuk memuat data berdasarkan jenjang
  const loadDataForJenjang = useCallback(async (jenjang) => {
    try {
      setError(null);
      setIsLoading(true);

      // Gunakan endpoint untuk mendapatkan semua data pendaftar
      const endpoint = `${import.meta.env.VITE_API_URL}/pendaftaran/data-pendaftar/${jenjang}`;
      console.log('Mengakses endpoint:', endpoint);

      // Ambil data pendaftar tanpa token
      const response = await axios.get(endpoint);
      console.log('Response lengkap:', response);

      // Periksa respons
      if (response.data && response.data.success) {
        const data = response.data.data;
        console.log('Data pendaftaran berhasil diambil');

        // Pastikan data adalah array
        if (Array.isArray(data)) {
          console.log(`Jumlah data: ${data.length}`);
          setPendaftaranData(data);
        } else if (data) {
          // Jika data bukan array tapi ada, konversi ke array
          console.log('Data bukan array, mengkonversi ke array');
          setPendaftaranData([data]);
        } else {
          console.log('Data kosong');
          setError('Data tidak tersedia');
          setPendaftaranData([]);
        }
      } else {
        console.log('Respons tidak berhasil:', response.data);
        setError('Gagal mengambil data');
        setPendaftaranData([]);
      }

      setIsLoading(false);
      return true;
    } catch (error) {
      console.error(`Error:`, error);
      setError(`Gagal memuat data: ${error.message}`);
      setIsLoading(false);
      setPendaftaranData([]);
      return false;
    }
  }, []);

  // Memuat data saat komponen dimount
  useEffect(() => {
    // Memuat data untuk semua jenjang saat komponen dimount
    loadDataForJenjang('1');
  }, [loadDataForJenjang]);

  // Handler untuk perubahan tab
  const handleTabChange = (index) => {
    setActiveTab(index);
    // Memuat data untuk semua jenjang
    loadDataForJenjang(index === 0 ? '1' : index === 1 ? '2' : '3');
  };

  // Mendapatkan data dengan filter pencarian
  const getFilteredData = useMemo(() => {
    // Pastikan pendaftaranData adalah array
    const data = Array.isArray(pendaftaranData) ? pendaftaranData : [];
    console.log('Data untuk filter:', data);

    if (!searchTerm.trim()) return data;

    const searchLower = searchTerm.toLowerCase();
    return data.filter(item => {
      if (!item) return false;

      // Debugging
      console.log('Item untuk filter:', item);

      // Coba semua kemungkinan properti yang mungkin ada dalam data
      return (
        // Nama pendaftar
        (item?.nama_siswa || '').toLowerCase().includes(searchLower) ||
        (item?.nama || '').toLowerCase().includes(searchLower) ||
        (item?.username || '').toLowerCase().includes(searchLower) ||

        // Sekolah asal
        (item?.sekolah_asal || '').toLowerCase().includes(searchLower) ||
        (item?.sekolah_asal_data?.nama || '').toLowerCase().includes(searchLower) ||
        (item?.id_sekolah_asal?.toString() || '').includes(searchLower) ||

        // Sekolah tujuan 1
        (item?.sekolah_tujuan_1_data?.nama || '').toLowerCase().includes(searchLower) ||
        (item?.sekolah_tujuan_nama || '').toLowerCase().includes(searchLower) ||
        (item?.id_sekolah_tujuan_1?.toString() || '').includes(searchLower) ||

        // Sekolah tujuan 2
        (item?.sekolah_tujuan_2_data?.nama || '').toLowerCase().includes(searchLower) ||
        (item?.sekolah_tujuan_2_nama || '').toLowerCase().includes(searchLower) ||
        (item?.id_sekolah_tujuan_2?.toString() || '').includes(searchLower) ||

        // Sekolah tujuan 3
        (item?.sekolah_tujuan_3_data?.nama || '').toLowerCase().includes(searchLower) ||
        (item?.sekolah_tujuan_3_nama || '').toLowerCase().includes(searchLower) ||
        (item?.id_sekolah_tujuan_3?.toString() || '').includes(searchLower)
      );
    });
  }, [pendaftaranData, searchTerm]);

  // Mendapatkan data yang akan ditampilkan di halaman saat ini
  const getCurrentPageData = useMemo(() => {
    // Pastikan getFilteredData adalah array sebelum menggunakan slice
    if (!Array.isArray(getFilteredData)) {
      console.error('getFilteredData bukan array:', getFilteredData);
      return [];
    }

    const startIndex = (currentPage - 1) * itemsPerPage;
    return getFilteredData.slice(startIndex, startIndex + itemsPerPage);
  }, [getFilteredData, currentPage, itemsPerPage]);

  // Menghitung total halaman
  const totalPages = useMemo(() => {
    // Pastikan getFilteredData adalah array sebelum menggunakan length
    const length = Array.isArray(getFilteredData) ? getFilteredData.length : 0;
    return Math.ceil(length / itemsPerPage);
  }, [getFilteredData, itemsPerPage]);

  // Handler untuk navigasi halaman
  const goToPage = (page) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  };

  // Handler untuk mengubah jumlah item per halaman
  const handleItemsPerPageChange = (e) => {
    setItemsPerPage(Number(e.target.value));
    setCurrentPage(1); // Reset ke halaman pertama
  };

  // Handler untuk pencarian
  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1); // Reset ke halaman pertama
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <Header />
      <Navbar />

      {/* Banner Section */}
      <div className="relative h-[300px] md:h-[400px] overflow-hidden">
        <img
          src={asset.banner1}
          alt="Banner Data Pendaftar"
          className="w-full h-full object-cover brightness-50 transform scale-105 hover:scale-110 transition-transform duration-700"
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-40">
          <h1 className="text-4xl md:text-6xl font-bold text-white text-center mb-4 animate-fade-in">
            DATA PENDAFTAR
          </h1>
          <div className="w-24 h-1 bg-blue-500 rounded-full animate-width"></div>
        </div>
      </div>

      {/* Data Pendaftar Content */}
      <div className="container mx-auto px-2 sm:px-4 py-8 sm:py-16">
        <div className="max-w-7xl mx-auto">
          <Card className="w-full">
            {/* Header dengan Judul */}
            <div className="text-center py-2 sm:py-4 bg-gray-50 border-b">
              <h2 className="text-lg sm:text-2xl font-bold text-gray-800">
                DATA PENDAFTAR SPMB
              </h2>
            </div>

            {/* Custom Tabs */}
            <div className="flex border-b">
              <button
                onClick={() => handleTabChange(0)}
                className={`flex-1 py-2 sm:py-3 text-base sm:text-lg font-semibold transition-colors duration-200
                  ${activeTab === 0
                    ? "bg-white text-blue-600 border-b-2 border-blue-600"
                    : "bg-gray-50 text-gray-600 hover:bg-gray-100"
                  }`}
              >
                Jenjang TK
              </button>
              <button
                onClick={() => handleTabChange(1)}
                className={`flex-1 py-2 sm:py-3 text-base sm:text-lg font-semibold transition-colors duration-200
                  ${activeTab === 1
                    ? "bg-white text-blue-600 border-b-2 border-blue-600"
                    : "bg-gray-50 text-gray-600 hover:bg-gray-100"
                  }`}
              >
                Jenjang SD
              </button>
              <button
                onClick={() => handleTabChange(2)}
                className={`flex-1 py-2 sm:py-3 text-base sm:text-lg font-semibold transition-colors duration-200
                  ${activeTab === 2
                    ? "bg-white text-blue-600 border-b-2 border-blue-600"
                    : "bg-gray-50 text-gray-600 hover:bg-gray-100"
                  }`}
              >
                Jenjang SMP
              </button>
            </div>

            {/* Tab Content */}
            <div className="p-6">
              {isLoading && getFilteredData.length === 0 ? (
                <div className="flex justify-center items-center h-64">
                  <LoadingSpinner />
                  <span className="ml-2">Memuat data...</span>
                </div>
              ) : error ? (
                <div className="text-red-500 text-center p-4">
                  <p>{error}</p>
                  <button
                    onClick={() => loadDataForJenjang('all')}
                    className="mt-2 bg-blue-500 text-white px-4 py-2 rounded"
                  >
                    Coba Lagi
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  {/* Kontrol Tabel - Pencarian dan Items Per Page */}
                  <div className="flex flex-col md:flex-row justify-between items-center mb-4 gap-2">
                    <div className="flex items-center">
                      <span className="text-sm text-gray-600 mr-2">Per halaman:</span>
                      <select
                        value={itemsPerPage}
                        onChange={handleItemsPerPageChange}
                        className="border rounded px-2 py-1 text-sm"
                      >
                        <option value={10}>10</option>
                        <option value={25}>25</option>
                        <option value={50}>50</option>
                        <option value={100}>100</option>
                      </select>
                    </div>

                    <div className="w-full md:w-64">
                      <Input
                        label="Cari..."
                        icon={<MagnifyingGlassIcon className="h-5 w-5" />}
                        value={searchTerm}
                        onChange={handleSearch}
                      />
                    </div>
                  </div>

                  {/* Tabel Data */}
                  <table className="min-w-full bg-white border border-gray-200">
                    <thead>
                      <tr className="bg-black">
                        <th className="py-3 px-4 border-b text-left font-semibold text-white">Nama Pendaftar</th>
                        <th className="py-3 px-4 border-b text-left font-semibold text-white">Sekolah Asal</th>
                        <th className="py-3 px-4 border-b text-left font-semibold text-white">Sekolah Tujuan</th>
                      </tr>
                    </thead>
                    <tbody>
                      {getCurrentPageData.length > 0 ? (
                        getCurrentPageData.map((item, index) => {
                          console.log('Rendering item:', item);
                          return (
                            <tr key={index} className="border-b border-blue-gray-50">
                              <td className="py-3 px-5">
                                <div className="flex items-center gap-4">
                                  <p className="text-sm">{item?.nama_siswa || item?.nama || item?.username || 'N/A'}</p>
                                </div>
                              </td>
                              <td className="py-3 px-5">
                                <p className="text-sm">
                                  {item?.sekolah_asal_data?.nama || item?.sekolah_asal || item?.id_sekolah_asal || 'N/A'}
                                </p>
                              </td>
                              <td className="py-3 px-5">
                                <div className="flex flex-col gap-1">
                                  {/* Sekolah Tujuan 1 */}
                                  <p className="text-sm">
                                    1. {item?.sekolah_tujuan_1_data.nama ? `${item.sekolah_tujuan_1_data.nama}` : '-'}
                                    {item?.jarak_sekolah_tujuan_1 &&
                                      <span className="ml-2 text-xs text-gray-500">({item.jarak_sekolah_tujuan_1} km)</span>}
                                  </p>

                                  {/* Sekolah Tujuan 2 */}
                                  <p className="text-sm">
                                    2. {item?.sekolah_tujuan_2_data.nama ? `${item.sekolah_tujuan_2_data.nama}` : '-'}
                                    {item?.jarak_sekolah_tujuan_2 &&
                                      <span className="ml-2 text-xs text-gray-500">({item.jarak_sekolah_tujuan_2} km)</span>}
                                  </p>

                                  {/* Sekolah Tujuan 3 */}
                                  <p className="text-sm">
                                    3. {item?.sekolah_tujuan_3_data.nama ? ` ${item.sekolah_tujuan_3_data.nama}` : '-'}
                                    {item?.jarak_sekolah_tujuan_3 &&
                                      <span className="ml-2 text-xs text-gray-500">({item.jarak_sekolah_tujuan_3} km)</span>}
                                  </p>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan="3" className="py-8 text-center text-gray-500">
                            {searchTerm ? 'Tidak ada hasil yang cocok dengan pencarian' : 'Tidak ada data pendaftar untuk jenjang ini'}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>

                  {/* Pagination dan Info Data */}
                  <div className="mt-4 flex flex-col md:flex-row justify-between items-center">
                    <div className="text-sm text-gray-500 mb-2 md:mb-0">
                      Menampilkan {Math.min(getFilteredData.length, 1 + (currentPage - 1) * itemsPerPage)} sampai {Math.min(currentPage * itemsPerPage, getFilteredData.length)} dari {getFilteredData.length} data
                    </div>

                    {totalPages > 1 && (
                      <div className="flex items-center gap-2">
                        <IconButton
                          variant="outlined"
                          size="sm"
                          onClick={() => goToPage(currentPage - 1)}
                          disabled={currentPage === 1}
                        >
                          <ChevronLeftIcon className="h-4 w-4" />
                        </IconButton>

                        <div className="flex items-center gap-1">
                          {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                            // Logika untuk menampilkan halaman di sekitar halaman saat ini
                            let pageToShow;
                            if (totalPages <= 5) {
                              pageToShow = i + 1;
                            } else if (currentPage <= 3) {
                              pageToShow = i + 1;
                            } else if (currentPage >= totalPages - 2) {
                              pageToShow = totalPages - 4 + i;
                            } else {
                              pageToShow = currentPage - 2 + i;
                            }

                            return (
                              <IconButton
                                key={pageToShow}
                                variant={currentPage === pageToShow ? "filled" : "text"}
                                size="sm"
                                color={currentPage === pageToShow ? "blue" : "gray"}
                                onClick={() => goToPage(pageToShow)}
                              >
                                {pageToShow}
                              </IconButton>
                            );
                          })}
                        </div>

                        <IconButton
                          variant="outlined"
                          size="sm"
                          onClick={() => goToPage(currentPage + 1)}
                          disabled={currentPage === totalPages}
                        >
                          <ChevronRightIcon className="h-4 w-4" />
                        </IconButton>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default DataPendaftar;