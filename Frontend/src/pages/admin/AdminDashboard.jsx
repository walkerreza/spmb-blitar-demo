import React, { useState, useEffect } from 'react';
import { Card, Typography, Button } from "@material-tailwind/react";
import AdminSidebar from '../../components/common/admin/AdminSidebar';
import AdminHeader from '../../components/common/admin/AdminHeader';
import AdminFooter from '../../components/common/admin/AdminFooter';
import {
  UsersIcon,
  BuildingLibraryIcon,
  DocumentArrowUpIcon,
  ArrowDownTrayIcon
} from "@heroicons/react/24/solid";
import { AdminGuard } from '../../utils/AuthGuard';
import axios from "axios";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const AdminDashboard = () => {
  const userData = JSON.parse(localStorage.getItem('userData') || sessionStorage.getItem('userData'));

  const [isOpen, setIsOpen] = useState(window.innerWidth >= 768);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadType, setUploadType] = useState('');
  const [dokumenData, setDokumenData] = useState({
    pakta_integritas: null,
    sk_panitia: null
  });

  const [statistik, setStatistik] = useState({
    pendaftar: 0,
    mendaftar: 0,
    diterima: 0
  });

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setIsMobile(width < 768);
      setIsOpen(width >= 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Fungsi untuk mengambil data statistik pendaftaran
  const fetchStatistik = async () => {
    try {
      if (!userData?.sekolah?.id_sekolah) {
        console.error("ID Sekolah tidak ditemukan dalam userData");
        return;
      }

      const id_sekolah = userData.sekolah.id_sekolah;

      const response = await axios.get(`${import.meta.env.VITE_API_URL}/pendaftaran/statistik/pendaftaran/${id_sekolah}`);
      if (response.data.status === "success") {
        setStatistik(response.data.data);
      } else {
        console.error("Error response:", response.data);
      }
    } catch (error) {
      console.error("Error detail:", {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      setStatistik({
        pendaftar: 0,
        mendaftar: 0,
        diterima: 0
      });
    }
  };

  // Mengambil data saat komponen dimount
  useEffect(() => {
    fetchStatistik();
    fetchDokumen();
  }, []);

  const toggleSidebar = () => setIsOpen(!isOpen);

  const handleUploadDocument = (type) => {
    setUploadType(type);
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = '.pdf,.jpg,.jpeg,.png'; // Terima file PDF, JPG, JPEG, dan PNG
    fileInput.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        // Validasi ukuran file (maksimal 5MB)
        if (file.size > 5 * 1024 * 1024) {
          toast.error('Ukuran file terlalu besar. Maksimal 5MB');
          return;
        }

        // Validasi tipe file
        const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
        if (!allowedTypes.includes(file.type)) {
          toast.error('Tipe file tidak diizinkan. Hanya file PDF, JPG, dan PNG yang diperbolehkan.');
          return;
        }

        setSelectedFile(file);
        uploadDocument(file, type);
      }
    };
    fileInput.click();
  };

  // Fungsi untuk mengambil data dokumen yang sudah diupload
  const fetchDokumen = async () => {
    try {
      if (!userData?.sekolah?.id_sekolah) {
        console.error("ID Sekolah tidak ditemukan dalam userData");
        return;
      }

      const id_sekolah = userData.sekolah.id_sekolah;

      console.log(`Mengambil data dokumen untuk sekolah dengan ID: ${id_sekolah}`);
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/data-dokumen/sekolah/${id_sekolah}`);
      console.log('Response dari fetchDokumen:', response.data);

      if (response.data.status === true) {
        if (response.data.data) {
          console.log('Data dokumen ditemukan:', response.data.data);
          setDokumenData(response.data.data);

          // Log status dokumen untuk debugging
          console.log('Status dokumen pakta_integritas:', !!response.data.data.pakta_integritas);
          console.log('Status dokumen sk_panitia:', !!response.data.data.sk_panitia);
        } else {
          console.log('Data dokumen tidak ditemukan');
          setDokumenData(null);
        }
      } else {
        console.error("Error response:", response.data);
        setDokumenData(null);
      }
    } catch (error) {
      console.error("Error fetching dokumen:", error);
      console.error('Error detail:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      setDokumenData(null);
    }
  };

  const uploadDocument = async (file, type) => {
    try {
      console.log(`Mencoba upload dokumen ${type}`, file);

      const formData = new FormData();

      // Gunakan nama field yang sesuai dengan yang diharapkan oleh backend
      // Pastikan nama field sama dengan yang diharapkan di multer.config.js
      // Field harus sama dengan yang didefinisikan di uploadPaktaSKFields
      if (type === 'pakta_integritas') {
        formData.append('pakta_integritas', file);
      } else if (type === 'sk_panitia') {
        formData.append('sk_panitia', file);
      }

      // Tambahkan id_sekolah jika diperlukan
      if (userData?.sekolah?.id_sekolah) {
        formData.append('id_sekolah', userData.sekolah.id_sekolah);
      } else {
        console.error('ID Sekolah tidak ditemukan dalam userData');
        toast.error('ID Sekolah tidak ditemukan, tidak dapat mengupload dokumen');
        return;
      }

      // Jika ada id_data_dokumen yang sudah ada, tambahkan untuk update
      if (dokumenData?.id_data_dokumen) {
        formData.append('id_data_dokumen', dokumenData.id_data_dokumen);
      }

      // Tambahkan document_type untuk informasi di backend
      formData.append('document_type', type);

      // Log formData untuk debugging
      console.log('FormData entries:');
      for (let pair of formData.entries()) {
        console.log(pair[0] + ': ' + pair[1]);
      }

      console.log('Mengirim request ke:', `${import.meta.env.VITE_API_URL}/data-dokumen/upload`);
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/data-dokumen/upload`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      console.log('Response dari server:', response.data);

      if (response.data.status === true) {
        toast.success(`Dokumen ${type === 'pakta_integritas' ? 'Pakta Integritas' : 'SK Panitia'} berhasil diupload`);
        fetchDokumen(); // Refresh dokumen setelah upload berhasil
      } else {
        toast.error(response.data.message || 'Gagal mengupload dokumen');
      }
    } catch (error) {
      console.error('Error uploading document:', error);
      console.error('Error detail:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      toast.error(error.response?.data?.message || 'Terjadi kesalahan saat mengupload dokumen');
    }
  };

  // Fungsi untuk mendownload dokumen
  const handleDownloadDocument = async (type) => {
    try {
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

      // Periksa apakah path file tersedia
      const filePath = dokumenData[columnName];
      if (!filePath) {
        console.error(`Path file tidak ditemukan untuk ${type} di kolom ${columnName}`);
        toast.error(`Dokumen ${type === 'pakta_integritas' ? 'Pakta Integritas' : 'SK Panitia'} belum diupload`);
        return;
      }

      console.log(`Mengunduh dokumen ${type} dengan ID: ${dokumenId}, path: ${filePath}`);

      // Buat URL untuk download
      const downloadUrl = `${import.meta.env.VITE_API_URL}/data-dokumen/download/${dokumenId}/${type}`;
      console.log('Download URL:', downloadUrl);

      // Download file sebagai blob
      const response = await axios.get(downloadUrl, {
        responseType: 'blob'
      });

      // Periksa jika response kosong atau tidak valid
      if (!response.data || response.data.size === 0) {
        console.error('Response data kosong atau tidak valid');
        toast.error('File tidak dapat diunduh, data kosong atau tidak valid');
        return;
      }

      console.log('Response dari server:', response);

      // Buat URL untuk file yang didownload
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;

      // Tentukan nama file untuk download
      const fileName = `${type === 'pakta_integritas' ? 'Pakta_Integritas' : 'SK_Panitia'}_${userData.sekolah.nama}`;

      // Tentukan ekstensi file berdasarkan tipe MIME dari response
      let fileExt = '.pdf'; // Default extension

      // Coba dapatkan tipe file dari header Content-Type
      const contentType = response.headers['content-type'];
      if (contentType) {
        if (contentType.includes('pdf')) fileExt = '.pdf';
        else if (contentType.includes('jpeg') || contentType.includes('jpg')) fileExt = '.jpg';
        else if (contentType.includes('png')) fileExt = '.png';
      } else if (dokumenData[`${type}_tipe`]) {
        // Fallback ke data dari database jika header tidak tersedia
        if (dokumenData[`${type}_tipe`].includes('pdf')) fileExt = '.pdf';
        else if (dokumenData[`${type}_tipe`].includes('jpeg') || dokumenData[`${type}_tipe`].includes('jpg')) fileExt = '.jpg';
        else if (dokumenData[`${type}_tipe`].includes('png')) fileExt = '.png';
      }

      console.log(`Mengunduh file dengan nama: ${fileName}${fileExt}`);

      link.setAttribute('download', fileName + fileExt);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success(`Dokumen ${type === 'pakta_integritas' ? 'Pakta Integritas' : 'SK Panitia'} berhasil diunduh`);
    } catch (error) {
      console.error('Error downloading document:', error);
      console.error('Error detail:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });

      // Pesan error yang lebih spesifik
      if (error.response) {
        if (error.response.status === 404) {
          toast.error('Dokumen tidak ditemukan di server');
        } else if (error.response.status === 403) {
          toast.error('Anda tidak memiliki akses untuk mengunduh dokumen ini');
        } else {
          toast.error(`Terjadi kesalahan saat mengunduh dokumen: ${error.response.status}`);
        }
      } else if (error.request) {
        toast.error('Tidak dapat terhubung ke server. Periksa koneksi internet Anda.');
      } else {
        toast.error(`Terjadi kesalahan: ${error.message}`);
      }
    }
  };

  const stats = [
    {
      title: "PENDAFTAR",
      value: statistik.pendaftar.toString(),
      icon: <UsersIcon className="w-8 h-8 text-blue-500" />
    },
    {
      title: "MENDAFTAR",
      value: statistik.mendaftar.toString(),
      icon: <UsersIcon className="w-8 h-8 text-green-500" />
    },
    {
      title: "DITERIMA",
      value: statistik.diterima.toString(),
      icon: <BuildingLibraryIcon className="w-8 h-8 text-purple-500" />
    }
  ];

  const schoolInfo = {
    npsn: userData?.sekolah?.npsn || "-",
    name: userData?.sekolah?.nama || "-",
    address: userData?.sekolah?.address || "-"
  };

  return (
    <AdminGuard>
      <div className="min-h-screen flex flex-col bg-[#EBEBEB]">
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
          theme="colored"
        />
        <div className="fixed top-0 w-full z-50">
          <AdminHeader isOpen={isOpen} toggleSidebar={toggleSidebar} />
        </div>

        <div className="flex flex-1 pt-[60px] ">
          <div className="fixed left-0 h-[calc(100vh-73px)] z-40">
            <AdminSidebar isOpen={isOpen} toggleSidebar={toggleSidebar} isMobile={isMobile} userData={userData} />
          </div>

          <div className={`flex-1 ${isOpen ? 'md:ml-64' : ''}`}>
            <main className="p-4 md:p-8">
              <div className="bg-yellow-50 p-4 rounded-lg mb-6 flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-yellow-800">
                    Panduan Penggunaan SPMB Online Kota Blitar bisa download disini
                    <button className="ml-2 bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600">
                      Download
                    </button>
                    atau langsung lihat videonya disini
                    <button className="ml-2 bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600">
                      Lihat
                    </button>
                  </p>
                </div>
                <button className="text-yellow-800 hover:text-yellow-900">
                  ×
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {stats.map((stat, index) => (
                  <Card key={index} className="p-6 flex flex-col items-center justify-center text-center">
                    {stat.icon}
                    <Typography variant="h1" className="mt-4 text-4xl font-bold">
                      {stat.value}
                    </Typography>
                    <Typography className="text-sm text-gray-600 font-semibold mt-2">
                      {stat.title}
                    </Typography>
                  </Card>
                ))}
              </div>

              <Card className="mt-6 p-6 relative">
                <Typography variant="h6" color="blue-gray" className="mb-4">
                  Informasi Sekolah
                </Typography>

                {/* Tombol di pojok kanan atas */}
                <div className="absolute top-6 right-6 flex gap-4">
                  <div className="flex flex-col gap-2">
                    <Button
                      className="flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 transition-all"
                      onClick={() => handleUploadDocument('pakta_integritas')}
                      size="sm"
                    >
                      <DocumentArrowUpIcon className="h-5 w-5" />
                      UPLOAD PAKTA INTEGRITAS
                    </Button>
                    <Button
                      className={`flex items-center justify-center gap-2 ${dokumenData?.dok_pakta_integritas ? 'bg-blue-500 hover:bg-blue-600' : 'bg-blue-300'} transition-all`}
                      onClick={() => handleDownloadDocument('pakta_integritas')}
                      disabled={!dokumenData?.dok_pakta_integritas}
                      size="sm"
                    >
                      <ArrowDownTrayIcon className="h-5 w-5" />
                      DOWNLOAD PAKTA INTEGRITAS
                    </Button>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Button
                      className="flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 transition-all"
                      onClick={() => handleUploadDocument('sk_panitia')}
                      size="sm"
                    >
                      <DocumentArrowUpIcon className="h-5 w-5" />
                      UPLOAD SK PANITIA
                    </Button>
                    <Button
                      className={`flex items-center justify-center gap-2 ${dokumenData?.dok_sk_panitia ? 'bg-green-500 hover:bg-green-600' : 'bg-green-300'} transition-all`}
                      onClick={() => handleDownloadDocument('sk_panitia')}
                      disabled={!dokumenData?.dok_sk_panitia}
                      size="sm"
                    >
                      <ArrowDownTrayIcon className="h-5 w-5" />
                      DOWNLOAD SK PANITIA
                    </Button>
                  </div>
                </div>

                {/* Informasi sekolah */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="flex">
                      <Typography className="w-32 text-gray-600">NPSN</Typography>
                      <Typography className="text-gray-800">: {schoolInfo.npsn}</Typography>
                    </div>
                    <div className="flex">
                      <Typography className="w-32 text-gray-600">Nama Sekolah</Typography>
                      <Typography className="text-gray-800">: {schoolInfo.name}</Typography>
                    </div>
                    <div className="flex">
                      <Typography className="w-32 text-gray-600">Alamat</Typography>
                      <Typography className="text-gray-800">: {schoolInfo.address}</Typography>
                    </div>
                  </div>
                </div>
              </Card>

            </main>
            <br /><br /><br /><br /><br /><br />
            <AdminFooter />
          </div>
        </div>
      </div>
    </AdminGuard>
  );
};

export default AdminDashboard;