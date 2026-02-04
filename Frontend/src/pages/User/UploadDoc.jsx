import React, { useState, useEffect } from 'react';
import { Card, Typography, Input, Checkbox } from "@material-tailwind/react";
import UserHeader from '../../components/common/User/UserHeader';
import UserSidebar from '../../components/common/User/UserSidebar';
import UserFooter from '../../components/common/User/UserFooter';
import { UploadButton } from '../../components/element/Button/variant';
import { BsPersonSquare } from "react-icons/bs";
import { UserGuard } from '../../utils/AuthGuard';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useNavigate } from 'react-router-dom';

const UploadDoc = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(window.innerWidth >= 768);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [loading, setLoading] = useState(false);
  const [required, setRequired] = useState(false);
  const [formData, setFormData] = useState({
    dok_akta: null,
    dok_kk: null,
    dok_kia: null,
    dok_skhun: null,
    dok_skdomisili: null,
    dok_foto: null,
    dok_sptjn_pendaftar: null,
    dok_ijazah: null,
    dok_bukti_pendukung_afirmasi: null,
    dok_bukti_pendukung_mutasi: null,
    dok_keterangan_disabilitas: null,
    keterangan_disabilitas: '',
  });
  const [previewImage, setPreviewImage] = useState('/images/default-avatar.png');
  const [uploadStatus, setUploadStatus] = useState({
    dok_akta: false,
    dok_kk: false,
    dok_kia: false,
    dok_skhun: false,
    dok_skdomisili: false,
    dok_foto: false,
    dok_sptjn_pendaftar: false,
    dok_ijazah: false,
    dok_bukti_pendukung_afirmasi: false,
    dok_bukti_pendukung_mutasi: false,
    dok_keterangan_disabilitas: false
  });
  const [pendaftaranId, setPendaftaranId] = useState(null);
  const [documentUrls, setDocumentUrls] = useState({
    dok_akta: '',
    dok_kk: '',
    dok_kia: '',
    dok_skhun: '',
    dok_keterangan_disabilitas: '',
    dok_skdomisili: '',
    dok_foto: '',
    dok_sptjn_pendaftar: '',
    dok_ijazah: '',
    dok_bukti_pendukung_afirmasi: '',
    dok_bukti_pendukung_mutasi: ''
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

  useEffect(() => {
    const fetchPendaftaranData = async () => {
      try {
        const userDataString = localStorage.getItem('userData');
        if (!userDataString) {
          toast.error('Silakan login terlebih dahulu');
          return;
        }

        const userData = JSON.parse(userDataString);
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/pendaftaran/user/${userData.id_user}`);

        console.log('Response from backend:', response.data); // Log response

        if (response.data.success && response.data.data) {
          const data = response.data.data;
          setPendaftaranId(data.id_pendaftaran);

          // Jika ada keterangan disabilitas, update state
          if (data.keterangan_disabilitas) {
            setFormData(prev => ({
              ...prev,
              keterangan_disabilitas: data.keterangan_disabilitas
            }));
          }

          // Update status upload berdasarkan data dari server
          setUploadStatus({
            dok_akta: !!data.dok_akta,
            dok_kk: !!data.dok_kk,
            dok_kia: !!data.dok_kia,
            dok_skhun: !!data.dok_skhun,
            dok_skdomisili: !!data.dok_skdomisili,
            dok_foto: !!data.dok_foto,
            dok_sptjn_pendaftar: !!data.dok_sptjn_pendaftar,
            dok_ijazah: !!data.dok_ijazah,
            dok_bukti_pendukung_afirmasi: !!data.dok_bukti_pendukung_afirmasi,
            dok_bukti_pendukung_mutasi: !!data.dok_bukti_pendukung_mutasi,
            dok_keterangan_disabilitas: !!data.dok_keterangan_disabilitas,
            keterangan_disabilitas: !!data.keterangan_disabilitas
          });

          if (data.dok_foto) {
            setPreviewImage(`${import.meta.env.VITE_API_URL}/content/uploads/pendaftaran/foto/${data.dok_foto}`);
          }

          // Update URL dokumen dengan path yang benar
          setDocumentUrls({
            dok_akta: data.dok_akta ? `${import.meta.env.VITE_API_URL}/content/uploads/pendaftaran/akta/${data.dok_akta}` : '',
            dok_kk: data.dok_kk ? `${import.meta.env.VITE_API_URL}/content/uploads/pendaftaran/kk/${data.dok_kk}` : '',
            dok_kia: data.dok_kia ? `${import.meta.env.VITE_API_URL}/content/uploads/pendaftaran/kia/${data.dok_kia}` : '',
            dok_skhun: data.dok_skhun ? `${import.meta.env.VITE_API_URL}/content/uploads/pendaftaran/skhun/${data.dok_skhun}` : '',
            dok_skdomisili: data.dok_skdomisili ? `${import.meta.env.VITE_API_URL}/content/uploads/pendaftaran/sk_domisili/${data.dok_skdomisili}` : '',
            dok_foto: data.dok_foto ? `${import.meta.env.VITE_API_URL}/content/uploads/pendaftaran/foto/${data.dok_foto}` : '',
            dok_sptjn_pendaftar: data.dok_sptjn_pendaftar ? `${import.meta.env.VITE_API_URL}/content/uploads/pendaftaran/sptjn_pendaftar/${data.dok_sptjn_pendaftar}` : '',
            dok_ijazah: data.dok_ijazah ? `${import.meta.env.VITE_API_URL}/content/uploads/pendaftaran/ijazah/${data.dok_ijazah}` : '',
            dok_bukti_pendukung_afirmasi: data.dok_bukti_pendukung_afirmasi ? `${import.meta.env.VITE_API_URL}/content/uploads/pendaftaran/bukti_pendukung_afirmasi/${data.dok_bukti_pendukung_afirmasi}` : '',
            dok_bukti_pendukung_mutasi: data.dok_bukti_pendukung_mutasi ? `${import.meta.env.VITE_API_URL}/content/uploads/pendaftaran/bukti_pendukung_mutasi/${data.dok_bukti_pendukung_mutasi}` : '',
            dok_keterangan_disabilitas: data.dok_keterangan_disabilitas ? `${import.meta.env.VITE_API_URL}/content/uploads/pendaftaran/keterangan_disabilitas/${data.dok_keterangan_disabilitas}` : ''
          });
        } else {
          toast.error('Data pendaftaran tidak ditemukan');
        }
      } catch (error) {
        console.error('Error fetching data:', error);
        toast.error('Gagal mengambil data pendaftaran');
      }
    };

    fetchPendaftaranData();
  }, []);

  const toggleSidebar = () => setIsOpen(!isOpen);

  const handleFileChange = (e, field) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error('Ukuran file tidak boleh lebih dari 2MB');
        e.target.value = '';
        return;
      }

      const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];
      if (!allowedTypes.includes(file.type)) {
        toast.error('Tipe file harus JPG, PNG, atau PDF');
        e.target.value = '';
        return;
      }

      // Preview untuk gambar
      if (field === 'dok_foto' && file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setPreviewImage(reader.result);
        };
        reader.readAsDataURL(file);
      }

      setFormData(prev => ({
        ...prev,
        [field]: file
      }));

      // Update status upload
      setUploadStatus(prev => ({
        ...prev,
        [field]: true
      }));
    }
  };

  // Fungsi untuk mendapatkan URL dokumen yang benar
  const getDocumentUrl = (url) => {
    if (!url) return null;
    // Hapus '/api' dari URL jika ada dan pastikan path sesuai dengan backend
    return url.replace('/api/', '/');
  };

  const renderDocumentLink = (fieldName, url) => {
    if (!url) return null;
    const correctedUrl = getDocumentUrl(url);

    const getDocumentIcon = (url) => {
      if (url.toLowerCase().endsWith('.pdf')) {
        return '📄';
      } else if (url.toLowerCase().match(/\.(jpg|jpeg|png)$/)) {
        return '🖼️';
      }
      return '📎';
    };

    return (
      <div className="flex items-center gap-2 mt-1">
        <span>{getDocumentIcon(url)}</span>
        <a
          href={correctedUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-blue-500 hover:text-blue-700 hover:underline truncate max-w-[200px]"
        >
          Lihat Dokumen
        </a>
      </div>
    );
  };

  const renderFileInput = (fieldName, label, name, required = false) => {
    return (
      <div className="flex items-start justify-between gap-4 mb-4">
        {/* <Typography variant="small" color="blue-gray" className="font-medium w-1/3">
          {label}
        </Typography> */}
        <label htmlFor={name} className="w-48">
          {label}{required && <span className="text-red-500">*</span>}
        </label>
        <div className="w-3/5 flex flex-col gap-1">
          <Input
            type="file"
            required={required}
            accept=".jpg,.jpeg,.png,.pdf"
            onChange={(e) => handleFileChange(e, fieldName)}
            className="!border !border-gray-300 bg-white text-gray-900 ring-4 ring-transparent placeholder:text-gray-500 focus:!border-gray-900 focus:!border-t-gray-900 focus:ring-gray-900/10"
            labelProps={{
              className: "hidden",
            }}
            containerProps={{ className: "min-w-[100px]" }}
          />
          <UploadStatus isUploaded={uploadStatus[fieldName]} url={documentUrls[fieldName]} fileName={fieldName.replace('dok_', '').toUpperCase()} />
          {renderDocumentLink(fieldName, documentUrls[fieldName])}
        </div>
      </div>
    );
  };

  const handleCheckboxChange = (e) => {
    setFormData(prev => ({
      ...prev,
      pernyataan: e.target.checked
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!pendaftaranId) {
      toast.error('Data pendaftaran tidak ditemukan');
      return;
    }

    if (!formData.pernyataan) {
      toast.error('Anda harus menyetujui pernyataan terlebih dahulu');
      return;
    }

    setLoading(true);
    const loadingToast = toast.loading('Sedang mengupload dokumen...');

    try {
      const formDataToSend = new FormData();

      // Mapping nama field ke nama kolom di database
      const fieldMapping = {
        dok_akta: 'dok_akta',
        dok_kk: 'dok_kk',
        dok_kia: 'dok_kia',
        dok_skhun: 'dok_skhun',
        dok_skdomisili: 'dok_skdomisili',
        dok_foto: 'dok_foto',
        dok_sptjn_pendaftar: 'dok_sptjn_pendaftar',
        dok_ijazah: 'dok_ijazah',
        dok_bukti_pendukung_afirmasi: 'dok_bukti_pendukung_afirmasi',
        dok_bukti_pendukung_mutasi: 'dok_bukti_pendukung_mutasi',
        dok_keterangan_disabilitas: 'dok_keterangan_disabilitas'
      };

      let fileCount = 0;
      const uploadedFiles = [];

      // Append files dengan nama field yang sesuai
      Object.entries(formData).forEach(([key, value]) => {
        if (key === 'keterangan_disabilitas' && value) {
          // Tambahkan teks keterangan disabilitas ke formData
          formDataToSend.append('keterangan_disabilitas', value);
        } else if (key !== 'pernyataan' && key !== 'keterangan_disabilitas' && value instanceof File) {
          const dbField = fieldMapping[key];
          if (dbField) {
            formDataToSend.append(dbField, value);
            fileCount++;
            uploadedFiles.push(key.replace('dok_', '').toUpperCase());
          }
        }
      });

      // Jika tidak ada file yang diupload dan tidak ada keterangan disabilitas, tampilkan error
      if (fileCount === 0 && !formData.keterangan_disabilitas) {
        toast.dismiss(loadingToast);
        toast.error('Pilih minimal satu dokumen untuk diupload atau isi keterangan disabilitas');
        setLoading(false);
        return;
      }

      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/pendaftaran/upload-dokumen-baru/${pendaftaranId}`,
        formDataToSend,
        {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      if (response.data.success) {
        toast.dismiss(loadingToast);

        // Refresh data dengan endpoint yang benar
        try {
          const userDataString = localStorage.getItem('userData');
          if (!userDataString) {
            toast.error('Silakan login terlebih dahulu');
            return;
          }

          const userData = JSON.parse(userDataString);
          const refreshResponse = await axios.get(`${import.meta.env.VITE_API_URL}/pendaftaran/user/${userData.id_user}`);

          if (refreshResponse.data.success && refreshResponse.data.data) {
            const data = refreshResponse.data.data;

            // Update status upload dan preview setelah berhasil
            setUploadStatus({
              dok_akta: !!data.dok_akta,
              dok_kk: !!data.dok_kk,
              dok_kia: !!data.dok_kia,
              dok_skhun: !!data.dok_skhun,
              dok_skdomisili: !!data.dok_skdomisili,
              dok_foto: !!data.dok_foto,
              dok_sptjn_pendaftar: !!data.dok_sptjn_pendaftar,
              dok_ijazah: !!data.dok_ijazah,
              dok_bukti_pendukung_afirmasi: !!data.dok_bukti_pendukung_afirmasi,
              dok_bukti_pendukung_mutasi: !!data.dok_bukti_pendukung_mutasi,
              dok_keterangan_disabilitas: !!data.dok_keterangan_disabilitas
            });

            // Update preview foto jika ada
            if (data.dok_foto) {
              setPreviewImage(`${import.meta.env.VITE_API_URL}/content/uploads/pendaftaran/foto/${data.dok_foto}`);
            }

            // Update URL dokumen
            setDocumentUrls({
              dok_akta: data.dok_akta ? `${import.meta.env.VITE_API_URL}/content/uploads/pendaftaran/akta/${data.dok_akta}` : '',
              dok_kk: data.dok_kk ? `${import.meta.env.VITE_API_URL}/content/uploads/pendaftaran/kk/${data.dok_kk}` : '',
              dok_kia: data.dok_kia ? `${import.meta.env.VITE_API_URL}/content/uploads/pendaftaran/kia/${data.dok_kia}` : '',
              dok_skhun: data.dok_skhun ? `${import.meta.env.VITE_API_URL}/content/uploads/pendaftaran/skhun/${data.dok_skhun}` : '',
              dok_skdomisili: data.dok_skdomisili ? `${import.meta.env.VITE_API_URL}/content/uploads/pendaftaran/sk_domisili/${data.dok_skdomisili}` : '',
              dok_foto: data.dok_foto ? `${import.meta.env.VITE_API_URL}/content/uploads/pendaftaran/foto/${data.dok_foto}` : '',
              dok_sptjn_pendaftar: data.dok_sptjn_pendaftar ? `${import.meta.env.VITE_API_URL}/content/uploads/pendaftaran/sptjn_pendaftar/${data.dok_sptjn_pendaftar}` : '',
              dok_ijazah: data.dok_ijazah ? `${import.meta.env.VITE_API_URL}/content/uploads/pendaftaran/ijazah/${data.dok_ijazah}` : '',
              dok_bukti_pendukung_afirmasi: data.dok_bukti_pendukung_afirmasi ? `${import.meta.env.VITE_API_URL}/content/uploads/pendaftaran/bukti_pendukung_afirmasi/${data.dok_bukti_pendukung_afirmasi}` : '',
              dok_bukti_pendukung_mutasi: data.dok_bukti_pendukung_mutasi ? `${import.meta.env.VITE_API_URL}/content/uploads/pendaftaran/bukti_pendukung_mutasi/${data.dok_bukti_pendukung_mutasi}` : '',
              dok_keterangan_disabilitas: data.dok_keterangan_disabilitas ? `${import.meta.env.VITE_API_URL}/content/uploads/pendaftaran/keterangan_disabilitas/${data.dok_keterangan_disabilitas}` : ''
            });

            // Reset form data setelah berhasil upload
            setFormData(prevData => ({
              ...prevData,
              dok_akta: null,
              dok_kk: null,
              dok_kia: null,
              dok_skhun: null,
              dok_skdomisili: null,
              dok_foto: null,
              dok_sptjn_pendaftar: null,
              dok_ijazah: null,
              dok_bukti_pendukung_afirmasi: null,
              dok_bukti_pendukung_mutasi: null,
              dok_keterangan_disabilitas: null
            }));

            // Tampilkan pesan sukses
            toast.success(`Berhasil mengupload dokumen: ${uploadedFiles.join(', ')}`);
          } else {
            console.error('Failed to refresh data:', refreshResponse);
            toast.error('Gagal memperbarui tampilan dokumen');
          }
        } catch (refreshError) {
          console.error('Error refreshing data:', refreshError);
          toast.error('Gagal memperbarui tampilan dokumen');
        }
      } else {
        toast.dismiss(loadingToast);
        toast.error(response.data.message || 'Gagal mengupload dokumen');
      }
    } catch (error) {
      toast.dismiss(loadingToast);
      console.error('Error uploading documents:', error);
      const errorMessage = error.response?.data?.message || 'Terjadi kesalahan saat mengupload dokumen';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const PhotoPreview = ({ imageUrl }) => {
    const correctedUrl = getDocumentUrl(imageUrl);

    return (
      <div className="w-48 h-48 border rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center">
        {imageUrl ? (
          <img
            src={correctedUrl}
            alt="Preview foto"
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = '/images/default-avatar.png';
            }}
          />
        ) : (
          <BsPersonSquare className="w-16 h-16 text-gray-400" />
        )}
      </div>
    );
  };

  const UploadStatus = ({ isUploaded, url, fileName }) => {
    if (!isUploaded) return null;

    return (
      <div className="flex flex-col gap-1">
        <div className="text-xs text-gray-600">
          Dokumen sudah diupload. Mengupload ulang akan mengganti dokumen sebelumnya
        </div>
        {url && (
          <div className="flex items-center gap-2">
            <span className="text-green-500">✓</span>
            <span className="text-sm text-gray-600 truncate max-w-[200px]">
              {fileName || 'Dokumen tersimpan'}
            </span>
          </div>
        )}
      </div>
    );
  };

  return (
    <UserGuard>
      <div className="min-h-screen bg-gray-50">
        <div className="fixed top-0 w-full z-50">
          <UserHeader isOpen={isOpen} toggleSidebar={toggleSidebar} isMobile={isMobile} />
        </div>

        <div className="flex flex-1 pt-[60px]">
          <div className="fixed left-0 h-[calc(100vh-73px)] z-40">
            <UserSidebar isOpen={isOpen} toggleSidebar={toggleSidebar} isMobile={isMobile} />
          </div>

          <div className={`flex-1 ${isOpen ? 'md:ml-64' : ''}`}>
            <main className="p-4 md:p-8">
              <Card className="p-6">
                <Typography variant="h4" color="blue-gray" className="mb-4">
                  Upload Dokumen
                </Typography>

                <div className="bg-blue-50 p-4 rounded-lg mb-6">
                  <ul className="list-disc pl-5 text-sm text-gray-700 space-y-1">
                    <li>Dokumen yang diupload harus memiliki ukuran/format jpg, png atau pdf</li>
                    <li>File dokumen tidak lebih dari 2 mb disetiap satu file</li>
                    <li>Pastikan dokumen yang diupload jelas dan tidak buram</li>
                  </ul>
                </div>

                <div className="flex flex-col md:flex-row gap-8">
                  {/* Form Upload */}
                  <form onSubmit={(e) => e.preventDefault()} className="flex-1">
                    <p className="text-sm text-gray-600 mb-4">
                      <span className="text-red-500">*</span> menandakan dokumen yang wajib diunggah.
                    </p>
                    <div className="space-y-4">
                      {renderFileInput('dok_akta', 'Akta Kelahiran', 'dok_akta', true)}
                      {renderFileInput('dok_kk', 'Kartu Keluarga', 'dok_kk', true)}
                      {renderFileInput('dok_kia', 'Kartu Identitas Anak', 'dok_kia')}
                      {renderFileInput('dok_skhun', 'SKHUN', 'dok_skhun')}
                      {renderFileInput('dok_skdomisili', 'Surat Keterangan Domisili', 'dok_skdomisili')}
                      {renderFileInput('dok_sptjn_pendaftar', 'SPTJN Pendaftar', 'dok_sptjn_pendaftar')}
                      {renderFileInput('dok_ijazah', 'Ijazah/Surat Keterangan dari Satuan Pendidikan Asal', 'dok_ijazah')}
                      {renderFileInput('dok_bukti_pendukung_afirmasi', 'Bukti Pendukung Afirmasi (KIP/KKS/PKH/Dll)', 'dok_bukti_pendukung_afirmasi')}
                      {renderFileInput('dok_bukti_pendukung_mutasi', 'Bukti Pendukung Mutasi (SK Mutasi Kerja, SK Guru khusus Anak Guru, SK Domisili sesuai Lokasi Kerja)', 'dok_bukti_pendukung_mutasi')}
                    </div>

                    <div className="flex items-start justify-between gap-4 mb-4 mt-8">
                      <label htmlFor="keteranganDisabilitas" className="w-48 text-lg text-gray-600">
                        Keterangan Disabilitas <span className="text-gray-600 text-xs font-extrabold">(jika ada)</span>
                      </label>
                      <div className="w-3/5">
                        <Input
                          type="file"
                          accept=".jpg,.jpeg,.png,.pdf"
                          onChange={(e) => handleFileChange(e, 'dok_keterangan_disabilitas')}
                          className="!border !border-gray-300 bg-white text-gray-900 ring-4 ring-transparent placeholder:text-gray-500 focus:!border-gray-900 focus:!border-t-gray-900 focus:ring-gray-900/10 mb-2"
                          labelProps={{
                            className: "hidden",
                          }}
                          containerProps={{ className: "min-w-[100px]" }}
                        />
                        <UploadStatus isUploaded={uploadStatus['dok_keterangan_disabilitas']} url={documentUrls['dok_keterangan_disabilitas']} fileName={'DISABILITAS'} />
                        {renderDocumentLink('dok_keterangan_disabilitas', documentUrls['dok_keterangan_disabilitas'])}
                        <div className="mt-4">
                        <textarea
                          id="keteranganDisabilitas"
                          name="keteranganDisabilitas"
                          rows="4"
                          placeholder="Tulis keterangan disabilitas di sini jika ada..."
                          className="w-full border border-gray-300 rounded-md p-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                          value={formData.keterangan_disabilitas}
                          onChange={(e) => setFormData(prev => ({
                            ...prev,
                            keterangan_disabilitas: e.target.value
                          }))}
                        ></textarea>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6">
                      <div className="flex items-center gap-2 mb-4">
                        <input
                          type="checkbox"
                          checked={formData.pernyataan}
                          onChange={handleCheckboxChange}
                          className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <Typography color="gray" className="font-normal">
                          Saya menyatakan bahwa dokumen yang saya upload adalah benar dan sesuai
                        </Typography>
                      </div>

                      <UploadButton
                        onClick={handleSubmit}
                        disabled={loading || !formData.pernyataan}
                        className="w-full md:w-auto"
                      >
                        {loading ? 'Mengupload...' : 'Upload Dokumen'}
                      </UploadButton>
                    </div>
                  </form>

                  <div className="w-full md:w-auto flex flex-col items-start gap-3">
                    {/* Label dan Preview */}
                    <div className="flex flex-col items-start">
                      <Typography variant="small" color="blue-gray" className="font-medium mb-2">
                        Preview Foto
                      </Typography>
                      <PhotoPreview imageUrl={previewImage} />
                    </div>

                    {/* Input Upload Foto */}
                    <div className="w-full mt-2">
                      <label className="text-sm font-medium block mb-1">
                        Pas Foto Terbaru Berwarna 4x6 <span className="text-red-500">*</span>
                      </label>
                      <Input
                        type="file"
                        accept=".jpg,.jpeg,.png,.pdf"
                        onChange={(e) => handleFileChange(e, 'dok_foto')}
                        required
                        className="!border !border-gray-300 bg-white text-gray-900 ring-4 ring-transparent placeholder:text-gray-500 focus:!border-gray-900 focus:!border-t-gray-900 focus:ring-gray-900/10 h-10"
                        labelProps={{ className: "hidden" }}
                        containerProps={{ className: "min-w-[100px]" }}
                      />
                      <UploadStatus
                        isUploaded={uploadStatus['dok_foto']}
                        url={documentUrls['dok_foto']}
                        fileName={'FOTO'}
                      />
                      {renderDocumentLink('dok_foto', documentUrls['dok_foto'])}
                    </div>
                  </div>

                </div>
              </Card>
            </main>

            <UserFooter />
          </div>
        </div>
      </div>
      <ToastContainer position="top-right" />
    </UserGuard>
  );
};

export default UploadDoc;