import React, { useState, useEffect, useRef } from 'react';
import { Card, Typography } from "@material-tailwind/react";
import SuperAdminHeader from '../../components/common/superadmin/SuperAdminHeader';
import SuperAdminSidebar from '../../components/common/superadmin/SuperAdminSidebar';
import SuperAdminFooter from '../../components/common/superadmin/SuperAdminFooter';
import Table from '../../components/table/TableVariant/Table';
import { AddButton, EditButton, DeleteButton } from '../../components/element/Button/variant';
import FormDialog from '../../components/dialog/FormDialog';
import DeleteDialog from '../../components/dialog/DeleteDialog';
import useFormDialog from '../../components/dialog/useFormDialog';
import SekolahForm from './Components/SekolahForm';
import { SuperAdminGuard } from '../../utils/AuthGuard';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import SelectField from '../../components/forms/FormsVariant/Component/SelectField';

const Sekolah = () => {
  const SelectFieldSimple = ({
    label,
    name,
    value,
    onChange,
    options,
    placeholder,
    className,
    error,
    ...props
  }) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
      const handleClickOutside = (event) => {
        if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
          setIsOpen(false);
        }
      };

      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleOptionClick = (selectedValue) => {
      onChange({ target: { name, value: selectedValue } });
      setIsOpen(false);
    };

    const selectedOption = options.find(opt => opt.value === value);

    return (
      <div className="relative" ref={dropdownRef}>
        {label && (
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {label}
          </label>
        )}
        <div 
          className={`w-full p-2.5 text-gray-700 bg-white border rounded-md shadow-sm outline-none appearance-none cursor-pointer flex items-center justify-between ${className} ${error ? 'border-red-500' : 'border-gray-300 hover:border-blue-500'}`}
          onClick={() => setIsOpen(!isOpen)}
        >
          <span className="block truncate font-medium">
            {selectedOption ? selectedOption.label : placeholder || 'Pilih opsi'}
          </span>
          <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={isOpen ? "M5 15l7-7 7 7" : "M19 9l-7 7-7-7"}></path>
          </svg>
        </div>

        {isOpen && (
          <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg">
            <div className="max-h-60 overflow-y-auto py-1">
              {options.map((option) => (
                <div
                  key={option.value}
                  className={`px-4 py-2 hover:bg-blue-50 cursor-pointer ${
                    option.value === value ? 'bg-blue-100 text-blue-700 font-medium' : 'text-gray-700'
                  }`}
                  onClick={() => handleOptionClick(option.value)}
                >
                  {option.label}
                </div>
              ))}
              {options.length === 0 && (
                <div className="px-4 py-2 text-gray-500 text-center">
                  Tidak ada hasil
                </div>
              )}
            </div>
          </div>
        )}
        
        {error && <span className="text-red-500 text-sm mt-1">{error}</span>}
      </div>
    );
  };

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [filteredCategories, setFilteredCategories] = useState([]);
  const [filteredSchools, setFilteredSchools] = useState([]);
  const [tipeSekolahList, setTipeSekolahList] = useState([]);
  
  // Definisi kategori sekolah dengan nama lengkap
  const schoolCategories = {
    all: { label: 'Semua Tipe Sekolah', ids: [] },
    TK: { label: 'TK (Taman Kanak-kanak)', ids: [112] },
    RA: { label: 'RA (Raudatul Athfal)', ids: [122] },
    SD: { label: 'SD (Sekolah Dasar)', ids: [211, 212] },
    MI: { label: 'MI (Madrasah Ibtidaiyah)', ids: [221, 222] },
    SLTP: { label: 'SMP (Sekolah Menengah Pertama)', ids: [311, 312] },
    MTS: { label: 'MTS (Madrasah Tsanawiyah)', ids: [321, 322] }
  };

  const [isOpen, setIsOpen] = useState(window.innerWidth >= 768);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  
  // State untuk form dan dialog
  const formDialog = useFormDialog();
  const [deleteDialog, setDeleteDialog] = useState({ 
    open: false, 
    data: null,
    errorMessage: '',
    showError: false 
  });
  const [selectedSchool, setSelectedSchool] = useState(null);
  const [loading, setLoading] = useState(false);
  const [schools, setSchools] = useState([]);
  const [pageTitle, setPageTitle] = useState('Data Sekolah');

  // Ref untuk form sekolah
  const sekolahFormRef = useRef(null);

  // Dapatkan role user
  const userData = JSON.parse(localStorage.getItem('userData') || '{}');
  const userRole = userData.id_grup_user;

  // Set judul halaman dan filter kategori berdasarkan role
  useEffect(() => {
    // Set judul halaman
    if (userRole === 4) {
      setPageTitle('Data Sekolah PAUD/TK');
      setFilteredCategories(['TK', 'RA']);
    } else if (userRole === 5) {
      setPageTitle('Data Sekolah SD');
      setFilteredCategories(['SD', 'MI']);
    } else if (userRole === 6) {
      setPageTitle('Data Sekolah SMP');
      setFilteredCategories(['SLTP', 'MTS']);
    } else if (userRole === 7) {
      setPageTitle('Data Sekolah KEMENAG');
      setFilteredCategories(['RA', 'MI', 'MTS']);
    } else {
      setPageTitle('Data Sekolah');
      setFilteredCategories(['TK', 'RA', 'SD', 'MI', 'SLTP', 'MTS']);
    }
  }, [userRole]);

  const toggleSidebar = () => setIsOpen(!isOpen);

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

      // Mengembalikan objek JavaScript biasa, bukan Headers object
      const headers = {
        'Authorization': `Bearer ${token}`
      };
      
      if (includeContentType) {
        headers['Content-Type'] = 'application/json';
      }
      
      return headers;
    } catch (error) {
      console.error('Error getting headers:', error);
      toast.error('Sesi anda telah berakhir, silahkan login kembali');
      setTimeout(() => {
        localStorage.removeItem('userData');
        window.location.href = '/';
      }, 2000);
      return {};
    }
  };

  // Fungsi untuk handle unauthorized response
  const handleUnauthorized = () => {
    toast.error('Sesi anda telah berakhir, silahkan login kembali');
    localStorage.removeItem('userData');
    setTimeout(() => {
      window.location.href = '/login';
    }, 2000);
  };

  // Fungsi untuk mengambil data sekolah
  const fetchSchools = async () => {
    try {
      setLoading(true);
      const headers = getHeaders();
      
      const response = await fetch(`${import.meta.env.VITE_API_URL}/sekolah`, {
        method: 'GET',
        headers: headers,
        credentials: 'include'
      });
      
      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      console.log('Response from API:', result);
      
      // Ambil data dari result.data
      const schoolData = result.data || [];
      console.log('School data:', schoolData);

      // Dapatkan role user
      const userData = JSON.parse(localStorage.getItem('userData') || '{}');
      const userRole = userData.id_grup_user;

      // Filter data sekolah berdasarkan role
      let filteredSchoolData = schoolData;
      
      if (userRole === 4) { // PAUD/TK
        filteredSchoolData = schoolData.filter(sekolah => {
          const schoolTypeId = sekolah.tipe_sekolah?.id_tipe_sekolah;
          return [112, 122].includes(schoolTypeId); // TK, RA
        });
      } else if (userRole === 5) { // SD
        filteredSchoolData = schoolData.filter(sekolah => {
          const schoolTypeId = sekolah.tipe_sekolah?.id_tipe_sekolah;
          return [211, 212, 221, 222].includes(schoolTypeId); // SDN, SDS, MIN, MIS
        });
      } else if (userRole === 6) { // SMP
        filteredSchoolData = schoolData.filter(sekolah => {
          const schoolTypeId = sekolah.tipe_sekolah?.id_tipe_sekolah;
          return [311, 312, 321, 322].includes(schoolTypeId); // SMPN, SMPS, MTSN, MTSS
        });
      } else if (userRole === 7) { // KEMENAG
        filteredSchoolData = schoolData.filter(sekolah => {
          const schoolTypeId = sekolah.tipe_sekolah?.id_tipe_sekolah;
          return [122, 221, 222, 321, 322].includes(schoolTypeId); // RA, MIN, MIS, MTSN, MTSS
        });
      }

      // Transform data
      const transformedData = filteredSchoolData.map(sekolah => {
        console.log('Processing school:', sekolah); // Log setiap sekolah
        return {
          id: sekolah.id_sekolah,
          id_sekolah: sekolah.id_sekolah,
          npsn: sekolah.npsn || '-',
          nama: sekolah.nama || '-',
          address: sekolah.address || '-',
          tipe_sekolah: sekolah.tipe_sekolah?.slug || '-', // Tambahkan tipe sekolah untuk pencarian
          raw: {
            ...sekolah,
            id_kecamatan: sekolah.id_kecamatan || sekolah.kecamatan?.id_kecamatan,
            id_kelurahan: sekolah.id_kelurahan || sekolah.kelurahan?.id_kelurahan,
            nama_kecamatan: sekolah.kecamatan?.nama_kecamatan,
            nama_kelurahan: sekolah.kelurahan?.nama_kelurahan
          }
        };
      });
      
      console.log('Final transformed data:', transformedData);
      setSchools(transformedData);
    } catch (error) {
      console.error('Error fetching schools:', error);
      toast.error(error.message || 'Gagal mengambil data sekolah');
      setSchools([]);
    } finally {
      setLoading(false);
    }
  };

  // Panggil fetchSchools saat komponen mount
  useEffect(() => {
    fetchSchools();
  }, []);

  // Fungsi untuk filter data berdasarkan pencarian
  const handleSearch = (searchQuery, data) => {
    if (!searchQuery) return data;
    
    const searchLower = searchQuery.toLowerCase().trim();
    
    // Filter berdasarkan tipe sekolah yang spesifik
    if (searchLower === "ra") {
      return data.filter(item => item.tipe_sekolah && item.tipe_sekolah.toLowerCase() === "ra");
    } else if (searchLower === "min") {
      return data.filter(item => item.tipe_sekolah && item.tipe_sekolah.toLowerCase() === "min");
    } else if (searchLower === "mis") {
      return data.filter(item => item.tipe_sekolah && item.tipe_sekolah.toLowerCase() === "mis");
    } else if (searchLower === "mtsn") {
      return data.filter(item => item.tipe_sekolah && item.tipe_sekolah.toLowerCase() === "mtsn");
    } else if (searchLower === "mtss") {
      return data.filter(item => item.tipe_sekolah && item.tipe_sekolah.toLowerCase() === "mtss");
    } else if (searchLower === "mi") {
      // Untuk MI, tampilkan MIN dan MIS
      return data.filter(item => 
        item.tipe_sekolah && 
        (item.tipe_sekolah.toLowerCase() === "min" || item.tipe_sekolah.toLowerCase() === "mis")
      );
    } else if (searchLower === "mts") {
      // Untuk MTS, tampilkan MTSN dan MTSS
      return data.filter(item => 
        item.tipe_sekolah && 
        (item.tipe_sekolah.toLowerCase() === "mtsn" || item.tipe_sekolah.toLowerCase() === "mtss")
      );
    }
    
    // Untuk pencarian lainnya, gunakan pencarian normal
    return data.filter(item => {
      // Pastikan setiap properti ada dan konversi ke string sebelum memanggil toLowerCase()
      const npsn = item.npsn ? String(item.npsn).toLowerCase() : '';
      const nama = item.nama ? String(item.nama).toLowerCase() : '';
      const tipe = item.tipe_sekolah ? String(item.tipe_sekolah).toLowerCase() : '';
      const alamat = item.address ? String(item.address).toLowerCase() : '';
      
      return npsn.includes(searchLower) || 
             nama.includes(searchLower) || 
             tipe.includes(searchLower) || 
             alamat.includes(searchLower);
    });
  };

  const columns = [
    { 
      key: 'npsn', 
      label: 'NPSN',
      render: (_, row) => row.npsn
    },
    { 
      key: 'nama', 
      label: 'Nama Sekolah',
      render: (_, row) => row.nama
    },
    { 
      key: 'address', 
      label: 'Alamat',
      render: (_, row) => row.address
    },
    {   
      key: 'aksi', 
      label: 'Aksi',
      render: (_, row) => (
        <div className="flex gap-2">
          <EditButton onClick={() => handleEdit(row)} />
          <DeleteButton onClick={() => handleDelete(row)} />
        </div>
      )
    }
  ];

  const handleAdd = () => {
    // Buka dialog tambah sekolah
    formDialog.openAdd({});
  };

  const handleEdit = (row) => {
    console.log('Edit row:', row);
    
    // Persiapkan data untuk form edit
    const formData = {
      id_sekolah: row.id_sekolah || row.id,
      npsn: row.raw?.npsn || row.npsn,
      id_tipe_sekolah: row.raw?.tipe_sekolah?.id_tipe_sekolah || row.id_tipe_sekolah,
      nama_sekolah: row.raw?.nama || row.nama,
      alamat: row.raw?.address || row.address,
      id_kecamatan: row.raw?.id_kecamatan,
      id_kelurahan: row.raw?.id_kelurahan,
      latitude: row.raw?.latitude || row.latitude,
      longitude: row.raw?.longitude || row.longitude,
      // Default values untuk field lain
      phone: '-',
      email: '-',
      zonasi: 0,
      prestasi: 0,
      pindahan: 0,
      afirmasi: 0,
      reguler: 0,
      // ID Provinsi dan Kota Blitar
      id_provinsi: 35, // Jawa Timur
      id_kabupaten_kota: 3505 // Kota Blitar
    };
    console.log('Prepared Edit Data:', formData);
    
    // Buka dialog edit dengan data yang sudah disiapkan
    formDialog.openEdit(formData);
  };

  const handleDelete = (row) => {
    console.log('Delete row:', row);
    const schoolId = row.id_sekolah || row.id || row.raw?.id_sekolah;
    
    if (!schoolId) {
      console.error('No valid school ID found in:', row);
      toast.error('ID Sekolah tidak valid');
      return;
    }

    setSelectedSchool({
      id_sekolah: schoolId,
      nama: row.nama || row.raw?.nama,
      ...row
    });
    setDeleteDialog({ 
      open: true, 
      data: row,
      errorMessage: '',
      showError: false 
    });
  };

  const handleSubmit = async (formData) => {
    try {
      setLoading(true);
      
      // Validasi form
      let isValid = true;
      let errorMessage = '';
      
      if (!formData?.npsn) {
        errorMessage = 'NPSN harus diisi';
        toast.error('NPSN harus diisi');
        isValid = false;
      } else if (!formData?.id_tipe_sekolah) {
        errorMessage = 'Jenis sekolah harus dipilih';
        toast.error('Jenis sekolah harus dipilih');
        isValid = false;
      } else if (!formData?.nama_sekolah) {
        errorMessage = 'Nama sekolah harus diisi';
        toast.error('Nama sekolah harus diisi');
        isValid = false;
      } else if (!formData?.alamat) {
        errorMessage = 'Alamat harus diisi';
        toast.error('Alamat harus diisi');
        isValid = false;
      } else if (!formData?.id_kecamatan) {
        errorMessage = 'Kecamatan harus dipilih';
        toast.error('Kecamatan harus dipilih');
        isValid = false;
      } else if (!formData?.id_kelurahan) {
        errorMessage = 'Kelurahan harus dipilih';
        toast.error('Kelurahan harus dipilih');
        isValid = false;
      } else if (!formData?.latitude || !formData?.longitude) {
        errorMessage = 'Lokasi harus dipilih pada peta';
        toast.error('Lokasi harus dipilih pada peta');
        isValid = false;
      }
      
      if (!isValid) {
        setLoading(false);
        return;
      }
      
      // Siapkan data untuk dikirim ke API
      const apiData = {
        npsn: parseInt(formData.npsn),
        id_tipe_sekolah: parseInt(formData.id_tipe_sekolah),
        nama: formData.nama_sekolah,
        address: formData.alamat,
        id_kecamatan: parseInt(formData.id_kecamatan),
        id_kelurahan: parseInt(formData.id_kelurahan),
        latitude: parseFloat(formData.latitude),
        longitude: parseFloat(formData.longitude),
        // Default values untuk field lain
        phone: '-',
        email: '-',
        zonasi: 0,
        prestasi: 0,
        pindahan: 0,
        afirmasi: 0,
        reguler: 0,
        // ID Provinsi dan Kota Blitar
        id_provinsi: 35, // Jawa Timur
        id_kabupaten_kota: 3505 // Kota Blitar
      };

      console.log('Data yang akan dikirim:', apiData);

      // Tentukan URL dan method berdasarkan mode
      const url = formDialog.mode === 'edit' 
        ? `${import.meta.env.VITE_API_URL}/sekolah/${formDialog.data.id_sekolah}`
        : `${import.meta.env.VITE_API_URL}/sekolah`;
      const method = formDialog.mode === 'edit' ? 'PUT' : 'POST';

      console.log('URL API:', url);
      console.log('Method:', method);

      // Ambil headers
      const headers = getHeaders();
      console.log('Headers:', headers);

      // Kirim data ke API
      const response = await fetch(url, {
        method: method,
        headers: headers,
        credentials: 'include',
        body: JSON.stringify(apiData)
      });

      const result = await response.json();
      console.log('Response dari server:', result);
      
      if (!response.ok) {
        // Tampilkan pesan error dari server menggunakan toast
        toast.error(result.message || 'Gagal menyimpan data sekolah');
        throw new Error(result.message || 'Gagal menyimpan data sekolah');
      }

      toast.success(
        formDialog.mode === 'edit' 
          ? 'Data sekolah berhasil diperbarui'
          : 'Data sekolah berhasil disimpan'
      );
      formDialog.close();
      fetchSchools(); // Refresh data sekolah
    } catch (error) {
      console.error('Error saving school:', error);
      toast.error(error.message || 'Gagal menyimpan data sekolah');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!selectedSchool) return;
    
    try {
      setLoading(true);
      console.log('Selected School Data:', selectedSchool);
      
      const headers = getHeaders();
      const deleteUrl = `${import.meta.env.VITE_API_URL}/sekolah/${selectedSchool.id_sekolah}`;
      console.log('Attempting to delete school at URL:', deleteUrl);

      const response = await fetch(deleteUrl, {
        method: 'DELETE',
        headers: headers,
        credentials: 'include'
      });

      const responseData = await response.json();
      console.log('Server Response:', {
        status: response.status,
        data: responseData
      });

      switch (response.status) {
        case 200:
        case 201:
        case 204:
          toast.success(responseData.message || 'Sekolah berhasil dihapus');
          setDeleteDialog({ open: false, data: null, errorMessage: '', showError: false });
          setSelectedSchool(null);
          await fetchSchools();
          break;
          
        case 401:
          handleUnauthorized();
          break;
          
        case 404:
          setDeleteDialog(prev => ({
            ...prev,
            errorMessage: 'Sekolah tidak ditemukan atau sudah dihapus',
            showError: true
          }));
          break;
          
        case 500:
          console.error('Server Error Details:', responseData);
          if (responseData.error && responseData.error.includes('violates foreign key constraint')) {
            setDeleteDialog(prev => ({
              ...prev,
              errorMessage: 'Sekolah ini tidak dapat dihapus karena masih memiliki data pendaftaran siswa yang terkait. Untuk menghapus sekolah ini:',
              showError: true,
              errorDetails: [
                '1. Pastikan tidak ada data pendaftaran siswa yang terkait',
                '2. Hapus atau pindahkan data pendaftaran siswa ke sekolah lain',
                '3. Setelah itu, Anda dapat mencoba menghapus sekolah ini kembali'
              ]
            }));
          } else {
            throw new Error(responseData.error || responseData.message || 'Terjadi kesalahan server saat menghapus sekolah');
          }
          break;
          
        default:
          throw new Error(responseData.message || `Terjadi kesalahan dengan status: ${response.status}`);
      }
      
    } catch (error) {
      console.error('Delete Error Details:', {
        message: error.message,
        stack: error.stack,
        cause: error.cause
      });
      
      setDeleteDialog(prev => ({
        ...prev,
        errorMessage: error.message,
        showError: true
      }));
      
    } finally {
      setLoading(false);
    }
  };

  // Filter sekolah berdasarkan kategori
  const filterSchools = (event) => {
    // Mendapatkan nilai kategori yang dipilih
    const categoryValue = event.target ? event.target.value : event;
    
    setSelectedCategory(categoryValue);
    
    let filtered = [...schools];
    
    // Filter berdasarkan kategori yang dipilih
    if (categoryValue !== 'all') {
      const categoryIds = schoolCategories[categoryValue]?.ids || [];
      filtered = filtered.filter(school => {
        const schoolTypeId = school.raw?.tipe_sekolah?.id_tipe_sekolah;
        return categoryIds.includes(schoolTypeId);
      });
    }
    
    setFilteredSchools(filtered);
  };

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
              <Card className="h-full w-full shadow-lg">
                <div className="p-2 sm:p-4">
                  <div className="mb-4 sm:mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex flex-col sm:flex-row items-center gap-4">
                      <Typography variant="h5" color="blue-gray" className="text-lg sm:text-xl">
                        {pageTitle}
                      </Typography>
                      <SelectFieldSimple 
                        value={selectedCategory} 
                        onChange={filterSchools}
                        label=" "
                        options={[
                          { value: 'all', label: schoolCategories.all.label },
                          ...filteredCategories.map(category => ({ value: category, label: schoolCategories[category].label }))
                        ]}
                        className="w-64"
                      />
                    </div>
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                      <AddButton onClick={handleAdd}>
                        Tambah Sekolah
                      </AddButton>
                    </div>
                  </div>
                  
                  {loading ? (
                    <div className="flex justify-center items-center h-32">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                    </div>
                  ) : (
                    <div className="w-full overflow-x-auto">
                      <Table
                        data={filteredSchools.length > 0 ? filteredSchools : schools}
                        columns={columns}
                        searchable={true}
                        exportable={true}
                        pagination={true}
                        perPage={10}
                        className="w-full"
                        onSearch={(searchQuery) => {
                          // Fungsi ini akan dipanggil saat pencarian dilakukan
                          return handleSearch(searchQuery, filteredSchools.length > 0 ? filteredSchools : schools);
                        }}
                      />
                      {schools.length === 0 && (
                        <div className="text-center py-4 text-gray-500">
                          Tidak ada data sekolah
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </Card>
            </div>
            <SuperAdminFooter />
          </div>
        </div>

        {/* Form Dialog */}
        <FormDialog
          open={formDialog.isOpen}
          onClose={formDialog.close}
          title={
            formDialog.mode === 'add' 
              ? userRole === 4 ? 'Tambah Sekolah PAUD/TK' : userRole === 5 ? 'Tambah Sekolah SD' : userRole === 6 ? 'Tambah Sekolah SMP' : userRole === 7 ? 'Tambah Sekolah KEMENAG' : 'Tambah Sekolah'
              : userRole === 4 ? 'Edit Sekolah PAUD/TK' : userRole === 5 ? 'Edit Sekolah SD' : userRole === 6 ? 'Edit Sekolah SMP' : userRole === 7 ? 'Edit Sekolah KEMENAG' : 'Edit Sekolah'
          }
          loading={loading}
          onSubmit={(e) => {
            e.preventDefault();
            // Panggil handleFormSubmit dari ref dan handle hasilnya
            if (sekolahFormRef.current) {
              const isValid = sekolahFormRef.current.handleFormSubmit();
              if (isValid) {
                handleSubmit(sekolahFormRef.current.getFormData());
              }
            }
          }}
        >
          <SekolahForm
            ref={sekolahFormRef}
            initialData={formDialog.data}
            mode={formDialog.mode}
            onSubmit={handleSubmit}
          />
        </FormDialog>

        {/* Delete Dialog */}
        <DeleteDialog
          open={deleteDialog.open}
          onClose={() => {
            setDeleteDialog({ open: false, data: null, errorMessage: '', showError: false });
            setSelectedSchool(null);
          }}
          onConfirm={handleConfirmDelete}
          title="Hapus Sekolah"
          message={
            deleteDialog.showError ? (
              <div className="space-y-2">
                <p className="text-red-500 font-medium">{deleteDialog.errorMessage}</p>
                {deleteDialog.errorDetails && (
                  <ul className="list-none space-y-1 text-sm text-gray-600 mt-2">
                    {deleteDialog.errorDetails.map((detail, index) => (
                      <li key={index}>{detail}</li>
                    ))}
                  </ul>
                )}
              </div>
            ) : (
              "Apakah Anda yakin ingin menghapus sekolah ini?"
            )
          }
          itemName={selectedSchool?.nama}
          loading={loading}
          showCancelButton={true}
          cancelLabel={deleteDialog.showError ? "Tutup" : "Batal"}
          confirmLabel={deleteDialog.showError ? null : "Hapus"}
        />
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
          style={{ zIndex: 9999 }}
        />
      </div>
    </SuperAdminGuard>
  );
};

export default Sekolah;