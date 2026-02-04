import React, { useState, useEffect, useCallback } from 'react';
import { Card, Typography } from "@material-tailwind/react";
import UserHeader from '../../components/common/User/UserHeader';
import UserSidebar from '../../components/common/User/UserSidebar';
import UserFooter from '../../components/common/User/UserFooter';
import { UserGuard } from '../../utils/AuthGuard';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useNavigate } from 'react-router-dom';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';

const Nilai = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(window.innerWidth >= 768);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('akademik');
  const [matpelData, setMatpelData] = useState([]);
  const [showNonAkademikForms, setShowNonAkademikForms] = useState([]);
  const [nonAkademikData, setNonAkademikData] = useState([]);
  const [newNonAkademik, setNewNonAkademik] = useState({
    tingkatLomba: 'Internasional',
    tingkatJuara: 'I',
    skorKategori: 'Skor Perorangan',
    penyelenggara: 'Pemerintah',
    skorNilai: ''
  });
  const [nilaiData, setNilaiData] = useState({
  });

  const tabs = [
    { id: 'akademik', label: 'Nilai Akademik' },
    { id: 'nonakademik', label: 'Nilai Non Akademik' },
    { id: 'kepemimpinan', label: 'Nilai Kepemimpinan' },
    { id: 'penambahan', label: 'Nilai Prestasi Tambahan' },
  ];

  const handleNilaiChange = (field, value) => {
    // Pastikan input adalah angka dan tidak lebih dari 100
    if (value === '' || (parseFloat(value) >= 0 && parseFloat(value) <= 100)) {
      setNilaiData(prev => {
        const newData = {
          ...prev,
          [field]: value
        };

        // Hitung rata-rata jika semua nilai telah diisi
        if (newData.nilai_bhs_indonesia && newData.nilai_ipa && newData.nilai_matematika) {
          const total = parseFloat(newData.nilai_bhs_indonesia) +
            parseFloat(newData.nilai_ipa) +
            parseFloat(newData.nilai_matematika);
          newData.rata_rata = (total / 3).toFixed(2);
        }

        return newData;
      });
    }
  };

  const handleSaveNilai = async () => {
    try {
      setSaving(true);
      const userDataString = localStorage.getItem('userData');
      if (!userDataString) {
        toast.error('Silakan login terlebih dahulu');
        navigate('/login');
        return;
      }

      // Validasi nilai
      if (!nilaiData.nilai_bhs_indonesia || !nilaiData.nilai_ipa || !nilaiData.nilai_matematika) {
        toast.error('Semua nilai harus diisi');
        return;
      }

      const userData = JSON.parse(userDataString);
      const response = await axios.put(
        `${import.meta.env.VITE_API_URL}/pendaftaran/user/${userData.id_user}`,
        {
          nilai_bhs_indonesia: parseFloat(nilaiData.nilai_bhs_indonesia),
          nilai_ipa: parseFloat(nilaiData.nilai_ipa),
          nilai_matematika: parseFloat(nilaiData.nilai_matematika)
        }
      );

      if (response.data.success) {
        toast.success('Nilai berhasil disimpan', {
          icon: '✓'
        });
      } else {
        toast.error(response.data.message || 'Gagal menyimpan nilai');
      }
    } catch (error) {
      console.error('Error saving nilai:', error);
      toast.error(error.response?.data?.message || 'Gagal menyimpan nilai');
    } finally {
      setSaving(false);
    }
  };

  // Fungsi untuk menyimpan nilai kepemimpinan
  const handleSaveKepemimpinan = async () => {
    try {
      setSaving(true);
      const userDataString = localStorage.getItem('userData');
      if (!userDataString) {
        toast.error('Silakan login terlebih dahulu');
        navigate('/login');
        return;
      }

      // Validasi konten
      if (kepemimpinanContent === 'class="placeholder">Tuliskan deskripsi kepemimpinan Anda di sini...' || 
          kepemimpinanContent === '' || 
          kepemimpinanContent === '') {
        toast.error('Deskripsi kepemimpinan harus diisi');
        return;
      }

      const userData = JSON.parse(userDataString);
      
      // Dapatkan data pendaftaran untuk mendapatkan id_pendaftaran
      const pendaftaranResponse = await axios.get(`${import.meta.env.VITE_API_URL}/pendaftaran/user/${userData.id_user}`);
      
      if (!pendaftaranResponse.data.success || !pendaftaranResponse.data.data) {
        toast.error('Gagal mendapatkan data pendaftaran');
        return;
      }
      
      const id_pendaftaran = pendaftaranResponse.data.data.id_pendaftaran;
      
      // Buat FormData untuk mengirim file dan data
      const formData = new FormData();
      formData.append('keterangan_nilai_kepemimpinan', kepemimpinanContent);
      
      if (kepemimpinanFile) {
        formData.append('dok_nilai_kepemimpinan', kepemimpinanFile);
      }
      
      // Kirim data ke endpoint
      const response = await axios.put(
        `${import.meta.env.VITE_API_URL}/pendaftaran/nilai-kepemimpinan/${id_pendaftaran}`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      if (response.data.success) {
        toast.success('Nilai kepemimpinan berhasil disimpan', {
          icon: '✓'
        });
      } else {
        toast.error(response.data.message || 'Gagal menyimpan nilai kepemimpinan');
      }
    } catch (error) {
      console.error('Error saving nilai kepemimpinan:', error);
      toast.error(error.response?.data?.message || 'Gagal menyimpan nilai kepemimpinan');
    } finally {
      setSaving(false);
    }
  };

  // Fungsi untuk menyimpan nilai prestasi tambahan
  const handleSavePrestasiTambahan = async () => {
    try {
      setSaving(true);
      const userDataString = localStorage.getItem('userData');
      if (!userDataString) {
        toast.error('Silakan login terlebih dahulu');
        navigate('/login');
        return;
      }

      // Validasi konten
      if (prestasiTambahanContent === '<p class="placeholder">Tuliskan deskripsi prestasi tambahan Anda di sini...</p>' || 
          prestasiTambahanContent === '<p></p>' || 
          prestasiTambahanContent === '') {
        toast.error('Deskripsi prestasi tambahan harus diisi');
        return;
      }

      const userData = JSON.parse(userDataString);
      
      // Dapatkan data pendaftaran untuk mendapatkan id_pendaftaran
      const pendaftaranResponse = await axios.get(`${import.meta.env.VITE_API_URL}/pendaftaran/user/${userData.id_user}`);
      
      if (!pendaftaranResponse.data.success || !pendaftaranResponse.data.data) {
        toast.error('Gagal mendapatkan data pendaftaran');
        return;
      }
      
      const id_pendaftaran = pendaftaranResponse.data.data.id_pendaftaran;
      
      // Buat FormData untuk mengirim file dan data
      const formData = new FormData();
      formData.append('keterangan_nilai_prestasi_tambahan', prestasiTambahanContent);
      
      if (prestasiTambahanFile) {
        formData.append('dok_nilai_prestasi_tambahan', prestasiTambahanFile);
      }
      
      // Kirim data ke endpoint
      const response = await axios.put(
        `${import.meta.env.VITE_API_URL}/pendaftaran/nilai-prestasi-tambahan/${id_pendaftaran}`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      if (response.data.success) {
        toast.success('Nilai prestasi tambahan berhasil disimpan', {
          icon: '✓'
        });
      } else {
        toast.error(response.data.message || 'Gagal menyimpan nilai prestasi tambahan');
      }
    } catch (error) {
      console.error('Error saving nilai prestasi tambahan:', error);
      toast.error(error.response?.data?.message || 'Gagal menyimpan nilai prestasi tambahan');
    } finally {
      setSaving(false);
    }
  };

  // Fetch matpel data
  useEffect(() => {
    const fetchMatpelData = async () => {
      try {
        // Dapatkan data user dari localStorage
        const userDataString = localStorage.getItem('userData');
        if (!userDataString) {
          toast.error('Silakan login terlebih dahulu');
          navigate('/login');
          return;
        }

        const userData = JSON.parse(userDataString);

        // Dapatkan data pendaftaran untuk mendapatkan id_tipe_sekolah_asal
        const pendaftaranResponse = await axios.get(`${import.meta.env.VITE_API_URL}/pendaftaran/user/${userData.id_user}`);

        if (pendaftaranResponse.data && pendaftaranResponse.data.success && pendaftaranResponse.data.data) {
          const pendaftaranData = pendaftaranResponse.data.data;

          // Simpan id_tipe_sekolah_asal ke state
          setNilaiData(prev => ({
            ...prev,
            id_tipe_sekolah_asal: pendaftaranData.id_tipe_sekolah_asal,
            id_sekolah_tujuan: pendaftaranData.id_sekolah_tujuan
          }));

          // Tentukan id_tipe_matpel berdasarkan id_tipe_sekolah_asal
          let idTipeMatpel = 1; // Default untuk tipe 211 dan 212

          if (pendaftaranData.id_tipe_sekolah_asal === 221 || pendaftaranData.id_tipe_sekolah_asal === 222) {
            idTipeMatpel = 2; // Untuk tipe 221 dan 222
          }

          // Ambil data mata pelajaran berdasarkan id_tipe_matpel
          const matpelResponse = await axios.get(`${import.meta.env.VITE_API_URL}/matpel/${idTipeMatpel}`);

          if (matpelResponse.data && matpelResponse.data.data) {
            setMatpelData(matpelResponse.data.data);
          } else {
            toast.error('Gagal memuat data mata pelajaran');
          }
        } else {
          toast.error(pendaftaranResponse.data?.message || 'Gagal memuat data pendaftaran');
        }
      } catch (error) {
        console.error('Error fetching data:', error);
        toast.error(error.response?.data?.message || 'Terjadi kesalahan saat memuat data');
      }
    };

    fetchMatpelData();
  }, [navigate]);

  // Fetch pendaftaran data
  useEffect(() => {
    const fetchPendaftaranData = async () => {
      try {
        const userDataString = localStorage.getItem('userData');
        if (!userDataString) {
          toast.error('Silakan login terlebih dahulu');
          navigate('/login');
          return;
        }

        const userData = JSON.parse(userDataString);
        setLoading(true);
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/pendaftaran/user/${userData.id_user}`);

        if (response.data && response.data.success && response.data.data) {
          const data = response.data.data;
          console.log('Data dari API:', data);

          const nilai = {
            rata_rata: '',
            id_tipe_sekolah_asal: data.id_tipe_sekolah_asal,
            id_sekolah_tujuan: data.id_sekolah_tujuan
          };

          // Hitung rata-rata jika semua nilai telah diisi
          if (nilai.nilai_bhs_indonesia && nilai.nilai_ipa && nilai.nilai_matematika) {
            const total = parseFloat(nilai.nilai_bhs_indonesia) +
              parseFloat(nilai.nilai_ipa) +
              parseFloat(nilai.nilai_matematika);
            nilai.rata_rata = (total / 3).toFixed(2);
          }

          setNilaiData(nilai);
        } else {
          toast.error(response.data?.message || 'Gagal memuat data pendaftaran');
        }
      } catch (error) {
        console.error('Error fetching pendaftaran data:', error);
        toast.error(error.response?.data?.message || 'Gagal memuat data pendaftaran');
      } finally {
        setLoading(false);
      }
    };

    fetchPendaftaranData();
  }, [navigate]);

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setIsOpen(width >= 768);
      setIsMobile(width < 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);



  // Fungsi untuk Menghitung rata-rata nilai
  const calculateAverage = (matpelId) => {
    const nilaiR1 = nilaiData[`nilai_r1_${matpelId}`] || 0;
    const nilaiR2 = nilaiData[`nilai_r2_${matpelId}`] || 0;
    const nilaiR3 = nilaiData[`nilai_r3_${matpelId}`] || 0;
    const nilaiR4 = nilaiData[`nilai_r4_${matpelId}`] || 0;
    const nilaiR5 = nilaiData[`nilai_r5_${matpelId}`] || 0;

    const total = parseFloat(nilaiR1) + parseFloat(nilaiR2) + parseFloat(nilaiR3) + parseFloat(nilaiR4) + parseFloat(nilaiR5);
    return (total / 5).toFixed(2);
  };

  const calculateTotalForColumn = (column) => {
    let total = 0;
    matpelData.forEach((matpel) => {
      const nilai = nilaiData[`nilai_${column}_${matpel.id_matpel}`] || 0;
      total += parseFloat(nilai);
    });
    return total.toFixed(2);
  };

  const calculateTotalAverage = () => {
    let total = 0;
    matpelData.forEach((matpel) => {
      total += parseFloat(calculateAverage(matpel.id_matpel));
    });
    return (total / matpelData.length).toFixed(2);
  };
  //

  // Opsi dropdown untuk form non-akademik
  const tingkatLombaOptions = ['Pilih Tingkat Lomba', 'Internasional', 'Nasional', 'Provinsi', 'Kabupaten', 'Kecamatan'];
  const tingkatJuaraOptions = ['Pilih Tingkat Juara', 'I', 'II', 'III', 'Hrp I', 'Hrp II', 'Hrp III'];
  const skorKategoriOptions = ['Pilih Skor Kategori', 'Skor Perorangan', 'Skor Ber-regu'];
  const penyelenggaraOptions = ['Pilih Penyelenggara', 'Pemerintah', 'Non Pemerintah'];

  // TipTap Editor untuk Nilai Kepemimpinan
  const [kepemimpinanContent, setKepemimpinanContent] = useState('<p class="placeholder">Tuliskan deskripsi kepemimpinan Anda di sini...</p>');
  const [kepemimpinanFirstEdit, setKepemimpinanFirstEdit] = useState(false);
  const [kepemimpinanFile, setKepemimpinanFile] = useState(null);
  const [kepemimpinanFileName, setKepemimpinanFileName] = useState('');
  const [kepemimpinanEditorKey, setKepemimpinanEditorKey] = useState(0); // Key untuk memaksa re-render editor

  // State untuk file non-akademik
  const [nonAkademikFile, setNonAkademikFile] = useState(null);
  const [nonAkademikFileName, setNonAkademikFileName] = useState('');

  // TipTap Editor untuk Nilai Prestasi Tambahan
  const [prestasiTambahanContent, setPrestasiTambahanContent] = useState('<p class="placeholder">Tuliskan deskripsi prestasi tambahan Anda di sini...</p>');
  const [prestasiTambahanFirstEdit, setPrestasiTambahanFirstEdit] = useState(false);
  const [prestasiTambahanFile, setPrestasiTambahanFile] = useState(null);
  const [prestasiTambahanFileName, setPrestasiTambahanFileName] = useState('');
  const [prestasiTambahanEditorKey, setPrestasiTambahanEditorKey] = useState(0); // Key untuk memaksa re-render editor

  // Fetch pendaftaran data dengan modifikasi untuk menyimpan konten editor
  useEffect(() => {
    const fetchEditorData = async () => {
      try {
        const userDataString = localStorage.getItem('userData');
        if (!userDataString) return;

        const userData = JSON.parse(userDataString);
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/pendaftaran/user/${userData.id_user}`);

        if (response.data && response.data.success && response.data.data) {
          const data = response.data.data;

          // Ambil data nilai kepemimpinan dan prestasi tambahan jika ada
          if (data.keterangan_nilai_kepemimpinan) {
            setKepemimpinanContent(data.keterangan_nilai_kepemimpinan);
            setKepemimpinanFirstEdit(true);
            // Memaksa re-render editor dengan konten baru
            setKepemimpinanEditorKey(prev => prev + 1);
          }

          if (data.dok_nilai_kepemimpinan) {
            setKepemimpinanFileName(data.dok_nilai_kepemimpinan.split('/').pop());
          }

          if (data.keterangan_nilai_prestasi_tambahan) {
            setPrestasiTambahanContent(data.keterangan_nilai_prestasi_tambahan);
            setPrestasiTambahanFirstEdit(true);
            // Memaksa re-render editor dengan konten baru
            setPrestasiTambahanEditorKey(prev => prev + 1);
          }

          if (data.dok_nilai_prestasi_tambahan) {
            setPrestasiTambahanFileName(data.dok_nilai_prestasi_tambahan.split('/').pop());
          }
        }
      } catch (error) {
        console.error('Error fetching editor data:', error);
      }
    };

    fetchEditorData();
  }, []);

  // Inisialisasi editor kepemimpinan dengan key untuk memaksa re-render
  const kepemimpinanEditor = useEditor(
    {
      extensions: [StarterKit, Image],
      content: kepemimpinanContent,
      onUpdate: ({ editor }) => {
        setKepemimpinanContent(editor.getHTML());
      },
      editorProps: {
        attributes: {
          class: 'prose max-w-none min-h-[280px] focus:outline-none w-full',
        },
      },
    },
    [kepemimpinanEditorKey] // Memaksa re-render ketika key berubah
  );

  // Menangani klik pada editor kepemimpinan
  const handleKepemimpinanEditorClick = useCallback(() => {
    if (!kepemimpinanFirstEdit) {
      setKepemimpinanFirstEdit(true);
      // Hanya set konten kosong jika konten saat ini adalah placeholder
      if (kepemimpinanContent === '<p class="placeholder">Tuliskan deskripsi kepemimpinan Anda di sini...</p>') {
        kepemimpinanEditor?.commands.setContent('<p></p>');
      }
      kepemimpinanEditor?.commands.focus();
    } else {
      kepemimpinanEditor?.chain().focus().run();
    }
  }, [kepemimpinanEditor, kepemimpinanFirstEdit, kepemimpinanContent]);

  // Inisialisasi editor prestasi tambahan dengan key untuk memaksa re-render
  const prestasiTambahanEditor = useEditor(
    {
      extensions: [StarterKit, Image],
      content: prestasiTambahanContent,
      onUpdate: ({ editor }) => {
        setPrestasiTambahanContent(editor.getHTML());
      },
      editorProps: {
        attributes: {
          class: 'prose max-w-none min-h-[280px] focus:outline-none w-full',
        },
      },
    },
    [prestasiTambahanEditorKey] // Memaksa re-render ketika key berubah
  );

  // Menangani klik pada editor prestasi tambahan
  const handlePrestasiTambahanEditorClick = useCallback(() => {
    if (!prestasiTambahanFirstEdit) {
      setPrestasiTambahanFirstEdit(true);
      // Hanya set konten kosong jika konten saat ini adalah placeholder
      if (prestasiTambahanContent === '<p class="placeholder">Tuliskan deskripsi prestasi tambahan Anda di sini...</p>') {
        prestasiTambahanEditor?.commands.setContent('');
      }
      prestasiTambahanEditor?.commands.focus();
    } else {
      prestasiTambahanEditor?.chain().focus().run();
    }
  }, [prestasiTambahanEditor, prestasiTambahanFirstEdit, prestasiTambahanContent]);

  // Fungsi untuk menambahkan gambar ke editor
  const addImage = useCallback((editor) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';

    input.onchange = async () => {
      if (input.files?.length) {
        const file = input.files[0];
        try {
          // Upload gambar ke server (dikomentari untuk demo)
          // const formData = new FormData();
          // formData.append('image', file);
          // const response = await axios.post(`${import.meta.env.VITE_API_URL}/upload`, formData);
          // const imageUrl = response.data.url;

          // Untuk demo, gunakan URL objek lokal
          const imageUrl = URL.createObjectURL(file);

          editor.chain().focus().setImage({ src: imageUrl }).run();
        } catch (error) {
          console.error('Error uploading image:', error);
        }
      }
    };

    input.click();
  }, []);

  // Fungsi untuk menangani upload file kepemimpinan
  const handleKepemimpinanFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Validasi ukuran file (maksimal 5MB)
      const maxSize = 5 * 1024 * 1024; // 5MB dalam bytes
      if (file.size > maxSize) {
        toast.error('Ukuran file melebihi batas maksimal 5MB');
        return;
      }

      setKepemimpinanFile(file);
      setKepemimpinanFileName(file.name);
      toast.success('File berhasil diunggah', {
        icon: '✓'
      });

      // Untuk implementasi nyata, upload file ke server
      // const formData = new FormData();
      // formData.append('file', file);
      // axios.post(`${import.meta.env.VITE_API_URL}/upload-file`, formData)
      //   .then(response => {
      //     console.log('File uploaded successfully', response.data);
      //     toast.success('File berhasil diunggah');
      //   })
      //   .catch(error => {
      //     console.error('Error uploading file:', error);
      //     toast.error('Gagal mengunggah file');
      //   });
    }
  };

  // Fungsi untuk menghapus file kepemimpinan
  const handleDeleteKepemimpinanFile = () => {
    setKepemimpinanFile(null);
    setKepemimpinanFileName('');
    toast.success('File berhasil dihapus', {
      icon: '✓'
    });
  };

  // Fungsi untuk menangani upload file prestasi tambahan
  const handlePrestasiTambahanFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Validasi ukuran file (maksimal 5MB)
      const maxSize = 5 * 1024 * 1024; // 5MB dalam bytes
      if (file.size > maxSize) {
        toast.error('Ukuran file melebihi batas maksimal 5MB');
        return;
      }

      setPrestasiTambahanFile(file);
      setPrestasiTambahanFileName(file.name);
      toast.success('File berhasil diunggah', {
        icon: '✓'
      });

      // Untuk implementasi nyata, upload file ke server
      // const formData = new FormData();
      // formData.append('file', file);
      // axios.post(`${import.meta.env.VITE_API_URL}/upload-file`, formData)
      //   .then(response => {
      //     console.log('File uploaded successfully', response.data);
      //     toast.success('File berhasil diunggah');
      //   })
      //   .catch(error => {
      //     console.error('Error uploading file:', error);
      //     toast.error('Gagal mengunggah file');
      //   });
    }
  };

  // Fungsi untuk menghapus file prestasi tambahan
  const handleDeletePrestasiTambahanFile = () => {
    setPrestasiTambahanFile(null);
    setPrestasiTambahanFileName('');
    toast.success('File berhasil dihapus', {
      icon: '✓'
    });
  };

  // Fungsi untuk menangani upload file non-akademik
  const handleNonAkademikFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Validasi ukuran file (maksimal 5MB)
      const maxSize = 5 * 1024 * 1024; // 5MB dalam bytes
      if (file.size > maxSize) {
        toast.error('Ukuran file melebihi batas maksimal 5MB');
        return;
      }

      setNonAkademikFile(file);
      setNonAkademikFileName(file.name);
      toast.success('File berhasil diunggah', {
        icon: '✓'
      });

      // Untuk implementasi nyata, upload file ke server
      // const formData = new FormData();
      // formData.append('file', file);
      // axios.post(`${import.meta.env.VITE_API_URL}/upload-file`, formData)
      //   .then(response => {
      //     console.log('File uploaded successfully', response.data);
      //     toast.success('File berhasil diunggah');
      //   })
      //   .catch(error => {
      //     console.error('Error uploading file:', error);
      //     toast.error('Gagal mengunggah file');
      //   });
    }
  };

  // Fungsi untuk menghapus file non-akademik
  const handleDeleteNonAkademikFile = () => {
    setNonAkademikFile(null);
    setNonAkademikFileName('');
    toast.success('File berhasil dihapus', {
      icon: '✓'
    });
  };

  // Fungsi untuk menghitung skor nilai berdasarkan parameter yang dipilih
  const hitungSkorNilai = (tingkatLomba, tingkatJuara, skorKategori, penyelenggara) => {
    // Periksa apakah semua pilihan sudah valid (bukan opsi "Pilih...")
    if (tingkatLomba.startsWith('Pilih') ||
      tingkatJuara.startsWith('Pilih') ||
      skorKategori.startsWith('Pilih') ||
      penyelenggara.startsWith('Pilih')) {
      return 0; // Kembalikan 0 jika ada pilihan yang belum valid
    }

    // Tabel nilai berdasarkan kombinasi tingkat lomba, tingkat juara, skor kategori, dan penyelenggara
    const tabelNilai = {
      'Internasional': {
        'I': {
          'Skor Perorangan': { 'Pemerintah': 1000, 'Non Pemerintah': 500 },
          'Skor Ber-regu': { 'Pemerintah': 250, 'Non Pemerintah': 125 }
        },
        'II': {
          'Skor Perorangan': { 'Pemerintah': 975, 'Non Pemerintah': 487.5 },
          'Skor Ber-regu': { 'Pemerintah': 243.75, 'Non Pemerintah': 121.875 }
        },
        'III': {
          'Skor Perorangan': { 'Pemerintah': 950, 'Non Pemerintah': 475 },
          'Skor Ber-regu': { 'Pemerintah': 237.5, 'Non Pemerintah': 118.75 }
        },
        'Hrp I': {
          'Skor Perorangan': { 'Pemerintah': 925, 'Non Pemerintah': 462.5 },
          'Skor Ber-regu': { 'Pemerintah': 231.25, 'Non Pemerintah': 115.625 }
        },
        'Hrp II': {
          'Skor Perorangan': { 'Pemerintah': 900, 'Non Pemerintah': 450 },
          'Skor Ber-regu': { 'Pemerintah': 225, 'Non Pemerintah': 112.5 }
        },
        'Hrp III': {
          'Skor Perorangan': { 'Pemerintah': 875, 'Non Pemerintah': 437.5 },
          'Skor Ber-regu': { 'Pemerintah': 218.75, 'Non Pemerintah': 109.375 }
        }
      },
      'Nasional': {
        'I': {
          'Skor Perorangan': { 'Pemerintah': 850, 'Non Pemerintah': 425 },
          'Skor Ber-regu': { 'Pemerintah': 212.5, 'Non Pemerintah': 106.25 }
        },
        'II': {
          'Skor Perorangan': { 'Pemerintah': 825, 'Non Pemerintah': 412.5 },
          'Skor Ber-regu': { 'Pemerintah': 206.25, 'Non Pemerintah': 103.125 }
        },
        'III': {
          'Skor Perorangan': { 'Pemerintah': 800, 'Non Pemerintah': 400 },
          'Skor Ber-regu': { 'Pemerintah': 200, 'Non Pemerintah': 100 }
        },
        'Hrp I': {
          'Skor Perorangan': { 'Pemerintah': 775, 'Non Pemerintah': 387.5 },
          'Skor Ber-regu': { 'Pemerintah': 193.75, 'Non Pemerintah': 96.875 }
        },
        'Hrp II': {
          'Skor Perorangan': { 'Pemerintah': 750, 'Non Pemerintah': 375 },
          'Skor Ber-regu': { 'Pemerintah': 187.5, 'Non Pemerintah': 93.75 }
        },
        'Hrp III': {
          'Skor Perorangan': { 'Pemerintah': 725, 'Non Pemerintah': 362.5 },
          'Skor Ber-regu': { 'Pemerintah': 181.25, 'Non Pemerintah': 90.625 }
        }
      },
      'Provinsi': {
        'I': {
          'Skor Perorangan': { 'Pemerintah': 700, 'Non Pemerintah': 350 },
          'Skor Ber-regu': { 'Pemerintah': 175, 'Non Pemerintah': 87.5 }
        },
        'II': {
          'Skor Perorangan': { 'Pemerintah': 675, 'Non Pemerintah': 337.5 },
          'Skor Ber-regu': { 'Pemerintah': 168.75, 'Non Pemerintah': 84.375 }
        },
        'III': {
          'Skor Perorangan': { 'Pemerintah': 650, 'Non Pemerintah': 325 },
          'Skor Ber-regu': { 'Pemerintah': 162.5, 'Non Pemerintah': 81.25 }
        },
        'Hrp I': {
          'Skor Perorangan': { 'Pemerintah': 625, 'Non Pemerintah': 312.5 },
          'Skor Ber-regu': { 'Pemerintah': 156.25, 'Non Pemerintah': 78.125 }
        },
        'Hrp II': {
          'Skor Perorangan': { 'Pemerintah': 600, 'Non Pemerintah': 300 },
          'Skor Ber-regu': { 'Pemerintah': 150, 'Non Pemerintah': 75 }
        },
        'Hrp III': {
          'Skor Perorangan': { 'Pemerintah': 575, 'Non Pemerintah': 287.5 },
          'Skor Ber-regu': { 'Pemerintah': 143.75, 'Non Pemerintah': 71.875 }
        }
      },
      'Kabupaten': {
        'I': {
          'Skor Perorangan': { 'Pemerintah': 550, 'Non Pemerintah': 275 },
          'Skor Ber-regu': { 'Pemerintah': 137.5, 'Non Pemerintah': 68.75 }
        },
        'II': {
          'Skor Perorangan': { 'Pemerintah': 525, 'Non Pemerintah': 262.5 },
          'Skor Ber-regu': { 'Pemerintah': 131.25, 'Non Pemerintah': 65.625 }
        },
        'III': {
          'Skor Perorangan': { 'Pemerintah': 500, 'Non Pemerintah': 250 },
          'Skor Ber-regu': { 'Pemerintah': 125, 'Non Pemerintah': 62.5 }
        },
        'Hrp I': {
          'Skor Perorangan': { 'Pemerintah': 475, 'Non Pemerintah': 237.5 },
          'Skor Ber-regu': { 'Pemerintah': 118.75, 'Non Pemerintah': 59.375 }
        },
        'Hrp II': {
          'Skor Perorangan': { 'Pemerintah': 450, 'Non Pemerintah': 225 },
          'Skor Ber-regu': { 'Pemerintah': 112.5, 'Non Pemerintah': 56.25 }
        },
        'Hrp III': {
          'Skor Perorangan': { 'Pemerintah': 425, 'Non Pemerintah': 212.5 },
          'Skor Ber-regu': { 'Pemerintah': 106.25, 'Non Pemerintah': 53.125 }
        }
      },
      'Kecamatan': {
        'I': {
          'Skor Perorangan': { 'Pemerintah': 400, 'Non Pemerintah': 200 },
          'Skor Ber-regu': { 'Pemerintah': 100, 'Non Pemerintah': 50 }
        },
        'II': {
          'Skor Perorangan': { 'Pemerintah': 375, 'Non Pemerintah': 187.5 },
          'Skor Ber-regu': { 'Pemerintah': 93.75, 'Non Pemerintah': 46.875 }
        },
        'III': {
          'Skor Perorangan': { 'Pemerintah': 350, 'Non Pemerintah': 175 },
          'Skor Ber-regu': { 'Pemerintah': 87.5, 'Non Pemerintah': 43.75 }
        },
        'Hrp I': {
          'Skor Perorangan': { 'Pemerintah': 325, 'Non Pemerintah': 162.5 },
          'Skor Ber-regu': { 'Pemerintah': 81.25, 'Non Pemerintah': 40.625 }
        },
        'Hrp II': {
          'Skor Perorangan': { 'Pemerintah': 300, 'Non Pemerintah': 150 },
          'Skor Ber-regu': { 'Pemerintah': 75, 'Non Pemerintah': 37.5 }
        },
        'Hrp III': {
          'Skor Perorangan': { 'Pemerintah': 275, 'Non Pemerintah': 137.5 },
          'Skor Ber-regu': { 'Pemerintah': 68.75, 'Non Pemerintah': 34.375 }
        }
      }
    };

    try {
      // Ambil nilai dari tabel berdasarkan kombinasi parameter
      const skorNilai = tabelNilai[tingkatLomba][tingkatJuara][skorKategori][penyelenggara];
      return skorNilai;
    } catch (error) {
      console.error('Error menghitung skor nilai:', error);
      return 0; // Kembalikan 0 jika terjadi kesalahan
    }
  };

  const handleNonAkademikChange = (field, value, index = 0) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');

      if (index !== undefined) {
        // Update specific form in array
        const updatedForms = [...showNonAkademikForms];
        updatedForms[index] = {
          ...updatedForms[index],
          [parent]: {
            ...updatedForms[index][parent],
            [child]: value
          }
        };

        // Hitung skor nilai secara otomatis jika salah satu field yang mempengaruhi berubah
        if (field === 'tingkatLomba' || field === 'tingkatJuara' || field === 'skorKategori' || field === 'penyelenggara') {
          const skorNilai = hitungSkorNilai(
            field === 'tingkatLomba' ? value : updatedForms[index].tingkatLomba,
            field === 'tingkatJuara' ? value : updatedForms[index].tingkatJuara,
            field === 'skorKategori' ? value : updatedForms[index].skorKategori,
            field === 'penyelenggara' ? value : updatedForms[index].penyelenggara
          );
          updatedForms[index].skorNilai = skorNilai;
        }

        setShowNonAkademikForms(updatedForms);
      } else {
        // Update newNonAkademik state
        setNewNonAkademik(prev => {
          const updated = {
            ...prev,
            [parent]: {
              ...prev[parent],
              [child]: value
            }
          };

          // Hitung skor nilai secara otomatis jika salah satu field yang mempengaruhi berubah
          if (field === 'tingkatLomba' || field === 'tingkatJuara' || field === 'skorKategori' || field === 'penyelenggara') {
            updated.skorNilai = hitungSkorNilai(
              field === 'tingkatLomba' ? value : updated.tingkatLomba,
              field === 'tingkatJuara' ? value : updated.tingkatJuara,
              field === 'skorKategori' ? value : updated.skorKategori,
              field === 'penyelenggara' ? value : updated.penyelenggara
            );
          }

          return updated;
        });
      }
    } else {
      if (index !== undefined) {
        // Update specific form in array
        const updatedForms = [...showNonAkademikForms];
        updatedForms[index] = {
          ...updatedForms[index],
          [field]: value
        };

        // Hitung skor nilai secara otomatis jika salah satu field yang mempengaruhi berubah
        if (field === 'tingkatLomba' || field === 'tingkatJuara' || field === 'skorKategori' || field === 'penyelenggara') {
          const skorNilai = hitungSkorNilai(
            updatedForms[index].tingkatLomba,
            updatedForms[index].tingkatJuara,
            updatedForms[index].skorKategori,
            updatedForms[index].penyelenggara
          );
          updatedForms[index].skorNilai = skorNilai;
        }

        setShowNonAkademikForms(updatedForms);
      } else {
        // Update newNonAkademik state
        setNewNonAkademik(prev => {
          const updated = {
            ...prev,
            [field]: value
          };

          // Hitung skor nilai secara otomatis jika salah satu field yang mempengaruhi berubah
          if (field === 'tingkatLomba' || field === 'tingkatJuara' || field === 'skorKategori' || field === 'penyelenggara') {
            updated.skorNilai = hitungSkorNilai(
              updated.tingkatLomba,
              updated.tingkatJuara,
              updated.skorKategori,
              updated.penyelenggara
            );
          }

          return updated;
        });
      }
    }
  };

  const handleAddNonAkademikForm = () => {
    // Tambahkan form baru ke array
    const newForm = {
      tingkatLomba: 'Pilih Tingkat Lomba',
      tingkatJuara: 'Pilih Tingkat Juara',
      skorKategori: 'Pilih Skor Kategori',
      penyelenggara: 'Pilih Penyelenggara',
      id: Date.now(), // Gunakan timestamp sebagai ID sementara
      skorNilai: 0 // Nilai default 0 karena belum ada pilihan valid
    };

    // Tambahkan langsung ke data non-akademik
    setNonAkademikData([...nonAkademikData, newForm]);
    // Tambahkan ke form yang sedang diedit
    setShowNonAkademikForms([...showNonAkademikForms, newForm]);
  };

  const handleCancelNonAkademikForm = (index) => {
    // Hapus form pada index tertentu
    const updatedForms = [...showNonAkademikForms];
    const formId = updatedForms[index].id;
    updatedForms.splice(index, 1);
    setShowNonAkademikForms(updatedForms);

    // Hapus juga dari data non-akademik jika ada
    const updatedData = nonAkademikData.filter(item => item.id !== formId);
    setNonAkademikData(updatedData);
  };

  useEffect(() => {
    // Pastikan loading diatur ke false setelah komponen dimount
    setLoading(false);
  }, []);

  return (
    <UserGuard>
      <div className="min-h-screen flex flex-col bg-gray-50">
        <div className="fixed top-0 w-full z-50">
          <UserHeader isOpen={isOpen} toggleSidebar={() => setIsOpen(!isOpen)} />
        </div>

        <div className="flex flex-1 pt-[60px] bg-gray-50">
          <div className="fixed left-0 h-[calc(100vh-64px)] z-40">
            <UserSidebar isOpen={isOpen} toggleSidebar={() => setIsOpen(!isOpen)} isMobile={isMobile} />
          </div>

          <div className={`flex-1 ${isOpen ? 'md:ml-64' : ''} bg-gray-50`}>
            <main className="p-2 sm:p-4 md:p-6 lg:p-8 bg-gray-50">
              {loading ? (
                <div className="flex justify-center items-center h-64">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                </div>
              ) : (
                <Card className="p-6 shadow-lg">
                  <div className="border-b pb-4 mb-6">
                    <Typography variant="h4" color="blue-gray" className="font-bold text-xl md:text-2xl">
                      Data Nilai
                    </Typography>
                    <Typography variant="small" color="gray" className="mt-1">
                      Masukkan nilai ujian akhir sekolah
                    </Typography>
                  </div>

                  {(nilaiData.id_tipe_sekolah_asal === 211 ||
                    nilaiData.id_tipe_sekolah_asal === 212 ||
                    nilaiData.id_tipe_sekolah_asal === 221 ||
                    nilaiData.id_tipe_sekolah_asal === 222 ||
                    nilaiData.id_tipe_sekolah_asal === 311 ||
                    nilaiData.id_tipe_sekolah_asal === 312 ||
                    nilaiData.id_tipe_sekolah_asal === 321 ||
                    nilaiData.id_tipe_sekolah_asal === 322 ||
                    nilaiData.id_tipe_sekolah_asal === 411 ||
                    nilaiData.id_tipe_sekolah_asal === 412 ||
                    nilaiData.id_tipe_sekolah_asal === 421 ||
                    nilaiData.id_tipe_sekolah_asal === 422 ||
                    nilaiData.id_tipe_sekolah_asal === 431 ||
                    nilaiData.id_tipe_sekolah_asal === 432 ||
                    nilaiData.id_tipe_sekolah_asal === 441 ||
                    nilaiData.id_tipe_sekolah_asal === 442) ? (
                    <div className="space-y-6">
                      {/* Tab Navigation */}
                      <div className="border-b border-gray-200">
                        <nav className="flex flex-wrap -mb-px">
                          {tabs.map((tab) => (
                            <button
                              key={tab.id}
                              onClick={() => setActiveTab(tab.id)}
                              className={`inline-block py-4 px-4 text-sm font-medium text-center border-b-2 ${activeTab === tab.id
                                  ? 'border-blue-500 text-blue-600'
                                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                            >
                              {tab.label}
                            </button>
                          ))}
                        </nav>
                      </div>

                      {/* Tab Content */}
                      <div className="mt-6">

                        {/* Nilai Akademik */}
                        {activeTab === 'akademik' && (
                          <div className="space-y-6">
                            <div className="overflow-x-auto">
                              <table className="min-w-full bg-white border border-gray-200">
                                <thead>
                                  <tr>
                                    <th className="border border-gray-200 px-4 py-2 text-center">No.</th>
                                    <th className="border border-gray-200 px-4 py-2 text-center">Mata Pelajaran</th>
                                    <th className="border border-gray-200 px-4 py-2 text-center">
                                      <div>Kelas IV</div>
                                      <div className="text-center">Semester I</div>
                                    </th>
                                    <th className="border border-gray-200 px-4 py-2 text-center">
                                      <div>Kelas IV</div>
                                      <div className="text-center">Semester II</div>
                                    </th>
                                    <th className="border border-gray-200 px-4 py-2 text-center">
                                      <div>Kelas V</div>
                                      <div className="text-center">Semester I</div>
                                    </th>
                                    <th className="border border-gray-200 px-4 py-2 text-center">
                                      <div>Kelas V</div>
                                      <div className="text-center">Semester II</div>
                                    </th>
                                    <th className="border border-gray-200 px-4 py-2 text-center">
                                      <div>Kelas VI</div>
                                      <div className="text-center">Semester I</div>
                                    </th>
                                    <th className="border border-gray-200 px-4 py-2 text-center">Skor</th>
                                  </tr>
                                  <tr>
                                    <th className="border border-gray-200 px-4 py-2"></th>
                                    <th className="border border-gray-200 px-4 py-2"></th>
                                    <th className="border border-gray-200 px-4 py-2 text-center">R1</th>
                                    <th className="border border-gray-200 px-4 py-2 text-center">R2</th>
                                    <th className="border border-gray-200 px-4 py-2 text-center">R3</th>
                                    <th className="border border-gray-200 px-4 py-2 text-center">R4</th>
                                    <th className="border border-gray-200 px-4 py-2 text-center">R5</th>
                                    <th className="border border-gray-200 px-4 py-2 text-center">(R1+R2+R3+R4+R5)/5</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {matpelData.length > 0 ? (
                                    matpelData.map((matpel, index) => (
                                      <tr key={matpel.id_matpel}>
                                        <td className="border border-gray-200 px-4 py-2 text-center">{index + 1}</td>
                                        <td className="border border-gray-200 px-4 py-2">{matpel.nama_matpel}</td>
                                        <td className="border border-gray-200 px-2 py-2">
                                          <input
                                            type="number"
                                            min="0"
                                            max="100"
                                            className="w-full text-center p-1 border border-gray-300 rounded"
                                            value={nilaiData[`nilai_r1_${matpel.id_matpel}`] || ''}
                                            onChange={(e) => handleNilaiChange(`nilai_r1_${matpel.id_matpel}`, e.target.value)}
                                          />
                                        </td>
                                        <td className="border border-gray-200 px-2 py-2">
                                          <input
                                            type="number"
                                            min="0"
                                            max="100"
                                            className="w-full text-center p-1 border border-gray-300 rounded"
                                            value={nilaiData[`nilai_r2_${matpel.id_matpel}`] || ''}
                                            onChange={(e) => handleNilaiChange(`nilai_r2_${matpel.id_matpel}`, e.target.value)}
                                          />
                                        </td>
                                        <td className="border border-gray-200 px-2 py-2">
                                          <input
                                            type="number"
                                            min="0"
                                            max="100"
                                            className="w-full text-center p-1 border border-gray-300 rounded"
                                            value={nilaiData[`nilai_r3_${matpel.id_matpel}`] || ''}
                                            onChange={(e) => handleNilaiChange(`nilai_r3_${matpel.id_matpel}`, e.target.value)}
                                          />
                                        </td>
                                        <td className="border border-gray-200 px-2 py-2">
                                          <input
                                            type="number"
                                            min="0"
                                            max="100"
                                            className="w-full text-center p-1 border border-gray-300 rounded"
                                            value={nilaiData[`nilai_r4_${matpel.id_matpel}`] || ''}
                                            onChange={(e) => handleNilaiChange(`nilai_r4_${matpel.id_matpel}`, e.target.value)}
                                          />
                                        </td>
                                        <td className="border border-gray-200 px-2 py-2">
                                          <input
                                            type="number"
                                            min="0"
                                            max="100"
                                            className="w-full text-center p-1 border border-gray-300 rounded"
                                            value={nilaiData[`nilai_r5_${matpel.id_matpel}`] || ''}
                                            onChange={(e) => handleNilaiChange(`nilai_r5_${matpel.id_matpel}`, e.target.value)}
                                          />
                                        </td>
                                        <td className="border border-gray-200 px-4 py-2 text-center font-semibold">
                                          {calculateAverage(matpel.id_matpel)}
                                        </td>
                                      </tr>
                                    ))
                                  ) : (
                                    <tr>
                                      <td colSpan="8" className="border border-gray-200 px-4 py-2 text-center">
                                        Belum ada data mata pelajaran
                                      </td>
                                    </tr>
                                  )}
                                  <tr className="bg-gray-50">
                                    <td colSpan="2" className="border border-gray-200 px-4 py-2 font-semibold text-right">
                                      Total Nilai / Skor
                                    </td>
                                    <td className="border border-gray-200 px-4 py-2 text-center font-semibold">
                                      {calculateTotalForColumn('r1')}
                                    </td>
                                    <td className="border border-gray-200 px-4 py-2 text-center font-semibold">
                                      {calculateTotalForColumn('r2')}
                                    </td>
                                    <td className="border border-gray-200 px-4 py-2 text-center font-semibold">
                                      {calculateTotalForColumn('r3')}
                                    </td>
                                    <td className="border border-gray-200 px-4 py-2 text-center font-semibold">
                                      {calculateTotalForColumn('r4')}
                                    </td>
                                    <td className="border border-gray-200 px-4 py-2 text-center font-semibold">
                                      {calculateTotalForColumn('r5')}
                                    </td>
                                    <td className="border border-gray-200 px-4 py-2 text-center font-semibold">
                                      {calculateTotalAverage()}
                                    </td>
                                  </tr>
                                </tbody>
                              </table>
                            </div>
                          </div>
                        )}

                        {/* Nilai Non Akademik */}
                        {activeTab === 'nonakademik' && (
                          <div className="space-y-6">
                            <div className="overflow-x-auto">
                              <div className="flex flex-col gap-6">
                                {/* Tabel Nilai Non Akademik */}
                                <table className="min-w-full bg-white border border-gray-200">
                                  <thead>
                                    <tr>
                                      <th rowSpan="2" className="border border-gray-200 px-4 py-2 text-center align-middle">
                                        <button
                                          onClick={handleAddNonAkademikForm}
                                          className="bg-blue-500 hover:bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center focus:outline-none font-sans leading-none"
                                          style={{ lineHeight: '0', paddingBottom: '1px' }}
                                        >
                                          +
                                        </button>
                                      </th>
                                      <th rowSpan="2" className="border border-gray-200 px-4 py-2 text-center align-middle">Tingkat Lomba</th>
                                      <th rowSpan="2" className="border border-gray-200 px-4 py-2 text-center align-middle">Tingkat Juara</th>
                                      <th rowSpan="2" className="border border-gray-200 px-4 py-2 text-center align-middle">Skor Kategori</th>
                                      <th rowSpan="2" className="border border-gray-200 px-4 py-2 text-center align-middle">Penyelenggara</th>
                                      <th rowSpan="2" className="border border-gray-200 px-4 py-2 text-center align-middle">Skor Nilai</th>
                                      <th rowSpan="2" className="border border-gray-200 px-4 py-2 text-center align-middle">Dokumen Pendukung</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {/* Forms untuk menambahkan data baru */}
                                    {showNonAkademikForms.map((form, formIndex) => (
                                      <tr key={`form-${formIndex}`} className="bg-blue-50">
                                        <td className="border border-gray-200 px-4 py-2 text-center">
                                          <button
                                            onClick={() => handleCancelNonAkademikForm(formIndex)}
                                            className="bg-red-500 hover:bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center mx-auto focus:outline-none font-sans leading-none"
                                            style={{ lineHeight: '0', paddingBottom: '1px' }}
                                            title="Batal"
                                          >
                                            -
                                          </button>
                                        </td>
                                        <td className="border border-gray-200 px-2 py-2">
                                          <select
                                            className="w-full p-2 border border-gray-300 rounded"
                                            value={form.tingkatLomba}
                                            onChange={(e) => handleNonAkademikChange('tingkatLomba', e.target.value, formIndex)}
                                          >
                                            {tingkatLombaOptions.map(option => (
                                              <option key={option} value={option}>{option}</option>
                                            ))}
                                          </select>
                                        </td>
                                        <td className="border border-gray-200 px-2 py-2">
                                          <select
                                            className="w-full p-2 border border-gray-300 rounded"
                                            value={form.tingkatJuara}
                                            onChange={(e) => handleNonAkademikChange('tingkatJuara', e.target.value, formIndex)}
                                          >
                                            {tingkatJuaraOptions.map(option => (
                                              <option key={option} value={option}>{option}</option>
                                            ))}
                                          </select>
                                        </td>
                                        <td className="border border-gray-200 px-2 py-2">
                                          <select
                                            className="w-full p-2 border border-gray-300 rounded"
                                            value={form.skorKategori}
                                            onChange={(e) => handleNonAkademikChange('skorKategori', e.target.value, formIndex)}
                                          >
                                            {skorKategoriOptions.map(option => (
                                              <option key={option} value={option}>{option}</option>
                                            ))}
                                          </select>
                                        </td>
                                        <td className="border border-gray-200 px-2 py-2">
                                          <select
                                            className="w-full p-2 border border-gray-300 rounded"
                                            value={form.penyelenggara}
                                            onChange={(e) => handleNonAkademikChange('penyelenggara', e.target.value, formIndex)}
                                          >
                                            {penyelenggaraOptions.map(option => (
                                              <option key={option} value={option}>{option}</option>
                                            ))}
                                          </select>
                                        </td>
                                        <td className="border border-gray-200 px-2 py-2">
                                          <input
                                            type="number"
                                            className="w-full p-2 border border-gray-300 rounded text-center bg-gray-100"
                                            value={form.skorNilai}
                                            readOnly
                                            placeholder="0"
                                          />
                                        </td>
                                        <td className="border border-gray-200 px-2 py-2 text-center">
                                          <label htmlFor="nonAkademikFileForm" className="inline-flex items-center px-2 py-1 bg-blue-50 text-blue-700 rounded hover:bg-blue-100 cursor-pointer transition-all duration-200 text-xs">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                            </svg>
                                            Upload
                                          </label>
                                          <input
                                            type="file"
                                            id="nonAkademikFileForm"
                                            className="hidden"
                                            onChange={handleNonAkademikFileUpload}
                                            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                                          />
                                        </td>
                                      </tr>
                                    ))}

                                    {/* Daftar data yang sudah ditambahkan */}
                                    {nonAkademikData.length > 0 && (
                                      <>
                                        {nonAkademikData.filter(item => !showNonAkademikForms.some(form => form.id === item.id)).map((item, index) => (
                                          <tr key={`data-${item.id}`}>
                                            <td className="border border-gray-200 px-4 py-2 text-center">{index + 1}</td>
                                            <td className="border border-gray-200 px-4 py-2 text-center">{item.tingkatLomba}</td>
                                            <td className="border border-gray-200 px-4 py-2 text-center">{item.tingkatJuara}</td>
                                            <td className="border border-gray-200 px-4 py-2 text-center">{item.skorKategori}</td>
                                            <td className="border border-gray-200 px-4 py-2 text-center">{item.penyelenggara}</td>
                                            <td className="border border-gray-200 px-4 py-2 text-center">{item.skorNilai || '-'}</td>
                                            <td className="border border-gray-200 px-4 py-2 text-center">
                                              {item.dokumenFile ? (
                                                <div className="flex items-center justify-center">
                                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                  </svg>
                                                </div>
                                              ) : (
                                                <div className="text-gray-400 text-sm">-</div>
                                              )}
                                            </td>
                                          </tr>
                                        ))}
                                      </>
                                    )}

                                    {/* Tampilkan pesan jika belum ada data */}
                                    {nonAkademikData.length === 0 && showNonAkademikForms.length === 0 && (
                                      <tr>
                                        <td colSpan="8" className="border border-gray-200 px-4 py-4 text-center text-gray-500">
                                          Belum ada data prestasi non-akademik. Klik tombol + untuk menambahkan.
                                        </td>
                                      </tr>
                                    )}
                                  </tbody>
                                </table>
                              </div>
                            </div>

                            {/* Petunjuk pengisian */}
                            <div className="mt-6 bg-blue-50 rounded-xl p-5 border border-blue-100">
                              <div className="text-center">
                                <h3 className="text-gray-700 font-medium mb-2">Petunjuk Pengisian</h3>
                                <p className="text-gray-600 mb-2">
                                  Klik tombol + untuk menambahkan prestasi non-akademik Anda.
                                  Pilih tingkat lomba dan juara, kemudian masukkan nilai skor sesuai dengan kategori.
                                </p>
                                <p className="text-gray-600">
                                  Untuk setiap prestasi, Anda dapat mengupload dokumen pendukung seperti sertifikat, piagam, atau bukti lainnya dengan mengklik tombol "Upload" pada kolom Dokumen Pendukung.
                                  Format yang diterima: PDF, DOC, DOCX, JPG, JPEG, PNG (Maks. 5MB).
                                </p>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Nilai Kepemimpinan */}
                        {activeTab === 'kepemimpinan' && (
                          <div className="space-y-6">
                            <div className="bg-white rounded-xl p-5 border border-gray-100">
                              <h3 className="text-center text-gray-700 font-medium mb-4">Deskripsi Kepemimpinan</h3>

                              {/* Toolbar Editor */}
                              <div className="border border-gray-200 rounded-t-lg bg-gray-50 p-2 flex flex-wrap gap-2">
                                <button
                                  onClick={() => kepemimpinanEditor.chain().focus().toggleBold().run()}
                                  className={`p-2 rounded ${kepemimpinanEditor?.isActive('bold') ? 'bg-blue-100' : 'hover:bg-gray-200'}`}
                                  title="Bold"
                                >
                                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M6 4h8a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"></path>
                                    <path d="M6 12h9a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"></path>
                                  </svg>
                                </button>

                                <button
                                  onClick={() => kepemimpinanEditor.chain().focus().toggleItalic().run()}
                                  className={`p-2 rounded ${kepemimpinanEditor?.isActive('italic') ? 'bg-blue-100' : 'hover:bg-gray-200'}`}
                                  title="Italic"
                                >
                                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <line x1="19" y1="4" x2="10" y2="4"></line>
                                    <line x1="14" y1="20" x2="5" y2="20"></line>
                                    <line x1="15" y1="4" x2="9" y2="20"></line>
                                  </svg>
                                </button>

                                <button
                                  onClick={() => kepemimpinanEditor.chain().focus().toggleHeading({ level: 2 }).run()}
                                  className={`p-2 rounded ${kepemimpinanEditor?.isActive('heading', { level: 2 }) ? 'bg-blue-100' : 'hover:bg-gray-200'}`}
                                  title="Heading"
                                >
                                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M6 12h12"></path>
                                    <path d="M6 4v16"></path>
                                    <path d="M18 4v16"></path>
                                  </svg>
                                </button>

                                <button
                                  onClick={() => kepemimpinanEditor.chain().focus().toggleBulletList().run()}
                                  className={`p-2 rounded ${kepemimpinanEditor?.isActive('bulletList') ? 'bg-blue-100' : 'hover:bg-gray-200'}`}
                                  title="Bullet List"
                                >
                                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <line x1="8" y1="6" x2="21" y2="6"></line>
                                    <line x1="8" y1="12" x2="21" y2="12"></line>
                                    <line x1="8" y1="18" x2="21" y2="18"></line>
                                    <line x1="3" y1="6" x2="3.01" y2="6"></line>
                                    <line x1="3" y1="12" x2="3.01" y2="12"></line>
                                    <line x1="3" y1="18" x2="3.01" y2="18"></line>
                                  </svg>
                                </button>

                                <button
                                  onClick={() => kepemimpinanEditor.chain().focus().toggleOrderedList().run()}
                                  className={`p-2 rounded ${kepemimpinanEditor?.isActive('orderedList') ? 'bg-blue-100' : 'hover:bg-gray-200'}`}
                                  title="Ordered List"
                                >
                                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <line x1="10" y1="6" x2="21" y2="6"></line>
                                    <line x1="10" y1="12" x2="21" y2="12"></line>
                                    <line x1="10" y1="18" x2="21" y2="18"></line>
                                    <path d="M4 6h1v4"></path>
                                    <path d="M4 10h2"></path>
                                    <path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"></path>
                                  </svg>
                                </button>

                                <button
                                  onClick={() => addImage(kepemimpinanEditor)}
                                  className="p-2 rounded hover:bg-gray-200"
                                  title="Add Image"
                                >
                                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                                    <circle cx="8.5" cy="8.5" r="1.5"></circle>
                                    <polyline points="21 15 16 10 5 21"></polyline>
                                  </svg>
                                </button>
                              </div>

                              {/* Editor Content */}
                              <div className="border border-gray-200 border-t-0 rounded-b-lg p-4 min-h-[300px] bg-white">
                                <EditorContent
                                  editor={kepemimpinanEditor}
                                  className="prose max-w-none min-h-[280px] cursor-text"
                                  onClick={handleKepemimpinanEditorClick}
                                />
                                <style jsx>{`
                                  .placeholder {
                                    color: #aaa;
                                  }
                                `}</style>
                              </div>

                              <div className="mt-4 space-y-2">
                                <div className="flex items-center">
                                  <label htmlFor="kepemimpinanFile" className="flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 cursor-pointer transition-all duration-200">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                    </svg>
                                    Upload File Pendukung
                                  </label>
                                  <input
                                    type="file"
                                    id="kepemimpinanFile"
                                    className="hidden"
                                    onChange={handleKepemimpinanFileUpload}
                                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                                  />
                                  {kepemimpinanFileName && (
                                    <div className="ml-3 flex items-center">
                                      <span className="text-sm text-gray-600">{kepemimpinanFileName}</span>
                                      <button
                                        onClick={handleDeleteKepemimpinanFile}
                                        className="ml-2 text-red-500 hover:text-red-700 focus:outline-none"
                                        title="Hapus file"
                                      >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                      </button>
                                    </div>
                                  )}
                                </div>
                                <p className="text-sm text-gray-500">Format file yang didukung: PDF, DOC, DOCX, JPG, JPEG, PNG (Maks. 5MB)</p>
                                {kepemimpinanFileName && !kepemimpinanFile && (
                                  <div className="mt-2 text-sm text-blue-600">
                                    <span>File sudah terunggah sebelumnya. Anda dapat mengunggah file baru untuk mengganti file yang ada.</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Nilai Prestasi Tambahan */}
                        {activeTab === 'penambahan' && (
                          <div className="space-y-6">
                            <div className="bg-white rounded-xl p-5 border border-gray-100">
                              <h3 className="text-center text-gray-700 font-medium mb-4">Deskripsi Prestasi Tambahan</h3>

                              {/* Toolbar Editor */}
                              <div className="border border-gray-200 rounded-t-lg bg-gray-50 p-2 flex flex-wrap gap-2">
                                <button
                                  onClick={() => prestasiTambahanEditor.chain().focus().toggleBold().run()}
                                  className={`p-2 rounded ${prestasiTambahanEditor?.isActive('bold') ? 'bg-blue-100' : 'hover:bg-gray-200'}`}
                                  title="Bold"
                                >
                                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M6 4h8a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"></path>
                                    <path d="M6 12h9a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"></path>
                                  </svg>
                                </button>

                                <button
                                  onClick={() => prestasiTambahanEditor.chain().focus().toggleItalic().run()}
                                  className={`p-2 rounded ${prestasiTambahanEditor?.isActive('italic') ? 'bg-blue-100' : 'hover:bg-gray-200'}`}
                                  title="Italic"
                                >
                                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <line x1="19" y1="4" x2="10" y2="4"></line>
                                    <line x1="14" y1="20" x2="5" y2="20"></line>
                                    <line x1="15" y1="4" x2="9" y2="20"></line>
                                  </svg>
                                </button>

                                <button
                                  onClick={() => prestasiTambahanEditor.chain().focus().toggleHeading({ level: 2 }).run()}
                                  className={`p-2 rounded ${prestasiTambahanEditor?.isActive('heading', { level: 2 }) ? 'bg-blue-100' : 'hover:bg-gray-200'}`}
                                  title="Heading"
                                >
                                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M6 12h12"></path>
                                    <path d="M6 4v16"></path>
                                    <path d="M18 4v16"></path>
                                  </svg>
                                </button>

                                <button
                                  onClick={() => prestasiTambahanEditor.chain().focus().toggleBulletList().run()}
                                  className={`p-2 rounded ${prestasiTambahanEditor?.isActive('bulletList') ? 'bg-blue-100' : 'hover:bg-gray-200'}`}
                                  title="Bullet List"
                                >
                                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <line x1="8" y1="6" x2="21" y2="6"></line>
                                    <line x1="8" y1="12" x2="21" y2="12"></line>
                                    <line x1="8" y1="18" x2="21" y2="18"></line>
                                    <line x1="3" y1="6" x2="3.01" y2="6"></line>
                                    <line x1="3" y1="12" x2="3.01" y2="12"></line>
                                    <line x1="3" y1="18" x2="3.01" y2="18"></line>
                                  </svg>
                                </button>

                                <button
                                  onClick={() => prestasiTambahanEditor.chain().focus().toggleOrderedList().run()}
                                  className={`p-2 rounded ${prestasiTambahanEditor?.isActive('orderedList') ? 'bg-blue-100' : 'hover:bg-gray-200'}`}
                                  title="Ordered List"
                                >
                                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <line x1="10" y1="6" x2="21" y2="6"></line>
                                    <line x1="10" y1="12" x2="21" y2="12"></line>
                                    <line x1="10" y1="18" x2="21" y2="18"></line>
                                    <path d="M4 6h1v4"></path>
                                    <path d="M4 10h2"></path>
                                    <path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"></path>
                                  </svg>
                                </button>

                                <button
                                  onClick={() => addImage(prestasiTambahanEditor)}
                                  className="p-2 rounded hover:bg-gray-200"
                                  title="Add Image"
                                >
                                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                                    <circle cx="8.5" cy="8.5" r="1.5"></circle>
                                    <polyline points="21 15 16 10 5 21"></polyline>
                                  </svg>
                                </button>
                              </div>

                              {/* Editor Content */}
                              <div className="border border-gray-200 border-t-0 rounded-b-lg p-4 min-h-[300px] bg-white">
                                <EditorContent
                                  editor={prestasiTambahanEditor}
                                  className="prose max-w-none min-h-[280px] cursor-text"
                                  onClick={handlePrestasiTambahanEditorClick}
                                />
                                <style jsx>{`
                                  .placeholder {
                                    color: #aaa;
                                  }
                                `}</style>
                              </div>

                              <div className="mt-4 space-y-2">
                                <div className="flex items-center">
                                  <label htmlFor="prestasiTambahanFile" className="flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 cursor-pointer transition-all duration-200">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                    </svg>
                                    Upload File Pendukung
                                  </label>
                                  <input
                                    type="file"
                                    id="prestasiTambahanFile"
                                    className="hidden"
                                    onChange={handlePrestasiTambahanFileUpload}
                                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                                  />
                                  {prestasiTambahanFileName && (
                                    <div className="ml-3 flex items-center">
                                      <span className="text-sm text-gray-600">{prestasiTambahanFileName}</span>
                                      <button
                                        onClick={handleDeletePrestasiTambahanFile}
                                        className="ml-2 text-red-500 hover:text-red-700 focus:outline-none"
                                        title="Hapus file"
                                      >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                      </button>
                                    </div>
                                  )}
                                </div>
                                <p className="text-sm text-gray-500">Format file yang didukung: PDF, DOC, DOCX, JPG, JPEG, PNG (Maks. 5MB)</p>
                                {prestasiTambahanFileName && !prestasiTambahanFile && (
                                  <div className="mt-2 text-sm text-blue-600">
                                    <span>File sudah terunggah sebelumnya. Anda dapat mengunggah file baru untuk mengganti file yang ada.</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Tombol Simpan */}
                        <div className="flex justify-center mt-8">
                          {activeTab === 'akademik' && (
                            <button
                              onClick={handleSaveNilai}
                              disabled={saving}
                              className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 focus:ring-4 focus:ring-blue-200 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {saving ? 'Menyimpan...' : 'Simpan Nilai Akademik'}
                            </button>
                          )}
                          
                          {activeTab === 'kepemimpinan' && (
                            <button
                              onClick={handleSaveKepemimpinan}
                              disabled={saving}
                              className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 focus:ring-4 focus:ring-blue-200 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {saving ? 'Menyimpan...' : 'Simpan Nilai Kepemimpinan'}
                            </button>
                          )}
                          
                          {activeTab === 'penambahan' && (
                            <button
                              onClick={handleSavePrestasiTambahan}
                              disabled={saving}
                              className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 focus:ring-4 focus:ring-blue-200 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {saving ? 'Menyimpan...' : 'Simpan Nilai Prestasi Tambahan'}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Typography variant="h6" color="gray" className="font-normal">
                        Mohon maaf, Halaman nilai tidak tersedia untuk jenjang pendidikan Anda saat ini.
                      </Typography>
                    </div>
                  )}
                </Card>
              )}
            </main>
            <UserFooter />
          </div>
        </div>
        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />
      </div>
    </UserGuard>
  );
};

export default Nilai;