import React, { useState, useEffect, useRef } from 'react';
import { Card, List } from "@material-tailwind/react";
import {
  PresentationChartBarIcon,
  UserCircleIcon,
  BuildingLibraryIcon,
  CalendarIcon,
  NewspaperIcon,
  ChartBarIcon,
  UsersIcon,
  InformationCircleIcon,
  ClipboardDocumentListIcon,
  PhotoIcon,
  ChevronDownIcon,
  CalculatorIcon
} from "@heroicons/react/24/solid";
import { Link, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';

const UserSidebar = ({ isOpen, toggleSidebar, isMobile }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const dropdownRefs = useRef({
    userManagement: useRef(null),
    monitoring: useRef(null)
  });

  // Initialize state from localStorage
  const [isUserManagementOpen, setIsUserManagementOpen] = useState(() => {
    const saved = localStorage.getItem('isUserManagementOpen');
    return saved ? JSON.parse(saved) : false;
  });

  const [isMonitoringOpen, setIsMonitoringOpen] = useState(() => {
    const saved = localStorage.getItem('isMonitoringOpen');
    return saved ? JSON.parse(saved) : false;
  });

  const [formData, setFormData] = useState(null);
  const [pendaftaranData, setPendaftaranData] = useState(null);
  const [isJalurPrestasi, setIsJalurPrestasi] = useState(false);

  useEffect(() => {
    const savedFormData = localStorage.getItem('formPendaftaran');
    if (savedFormData) {
      setFormData(JSON.parse(savedFormData));
    }

    // Ambil data pendaftaran pengguna
    const fetchPendaftaranData = async () => {
      try {
        const userDataString = localStorage.getItem('userData');
        if (!userDataString) return;

        const userData = JSON.parse(userDataString);
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/pendaftaran/user/${userData.id_user}`);

        if (response.data.success) {
          setPendaftaranData(response.data.data);

          // Cek apakah jalur pendaftaran adalah prestasi (id_jalur_pendaftaran = 2)
          const isPrestasiJalur = response.data.data.id_jalur_pendaftaran === 2 ||
            (response.data.data.jalur_pendaftaran &&
              response.data.data.jalur_pendaftaran.nama &&
              response.data.data.jalur_pendaftaran.nama.toLowerCase() === 'prestasi');

          setIsJalurPrestasi(isPrestasiJalur);
        }
      } catch (err) {
        console.error('Error fetching pendaftaran data:', err);
      }
    };

    fetchPendaftaranData();
  }, []);

  // Update localStorage when dropdown states change
  useEffect(() => {
    localStorage.setItem('isUserManagementOpen', JSON.stringify(isUserManagementOpen));
  }, [isUserManagementOpen]);

  useEffect(() => {
    localStorage.setItem('isMonitoringOpen', JSON.stringify(isMonitoringOpen));
  }, [isMonitoringOpen]);

  // Handle clicks outside dropdowns
  useEffect(() => {
    const handleClickOutside = (event) => {
      // Check User Management dropdown
      if (isUserManagementOpen &&
        dropdownRefs.current.userManagement.current &&
        !dropdownRefs.current.userManagement.current.contains(event.target)) {
        setIsUserManagementOpen(false);
      }

      // Check Monitoring dropdown
      if (isMonitoringOpen &&
        dropdownRefs.current.monitoring.current &&
        !dropdownRefs.current.monitoring.current.contains(event.target)) {
        setIsMonitoringOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isUserManagementOpen, isMonitoringOpen]);

  const activeClass = "align-middle select-none font-sans font-bold text-center transition-all disabled:opacity-50 disabled:shadow-none disabled:pointer-events-none text-sm py-3 rounded-lg bg-gradient-to-tr from-blue-500 to-blue-600 text-white shadow-md shadow-blue-500/10 hover:shadow-lg hover:shadow-blue-500/20 active:opacity-[0.85] w-full flex items-center gap-4 px-4 capitalize mb-1";
  const inactiveClass = "align-middle select-none font-sans font-bold text-center transition-all disabled:opacity-50 disabled:shadow-none disabled:pointer-events-none text-sm py-3 rounded-lg text-gray-200 hover:bg-gray-700 active:bg-gray-800 w-full flex items-center gap-4 px-4 capitalize mb-1";

  const handleLinkClick = (path) => {

    // Simpan lokasi saat ini di localStorage untuk debugging
    localStorage.setItem('lastNavigation', path);

    if (isMobile) {
      toggleSidebar();
    }

    // Tambahkan delay kecil untuk memastikan event handler selesai
    setTimeout(() => {
      navigate(path);
    }, 50);
  };

  return (
    <>
      {/* Overlay for mobile */}
      {isMobile && isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40"
          onClick={toggleSidebar}
        />
      )}


      <div
        className={`fixed md:static inset-y-0 left-0 z-40 transform ${isOpen ? "translate-x-0" : "-translate-x-full"
          } transition-transform duration-300 ease-in-out ${isMobile
            ? 'h-screen top-0 pt-[60px]'
            : 'h-[calc(100vh-60px)] top-[60px]'
          } overflow-y-auto custom-scrollbar bg-gray-900`}
      >
        <Card className={`min-h-full ${isMobile
          ? 'w-[240px] sm:w-[280px] md:w-[320px]'
          : 'w-56 xl:w-64'
          } p-3 shadow-xl shadow-blue-gray-900/5 bg-gray-900 rounded-none border-0`}>


          {/* Title dengan padding lebih kecil */}
          <div className="my-4">
            <h5 className="text-xs font-bold text-gray-400 uppercase px-4">MAIN NAVIGATION</h5>
          </div>

          <List className="min-w-[42px] space-y-2">
            <Link
              to="/user"
              className={`${location.pathname === '/user' ? activeClass : inactiveClass} flex items-center gap-3 px-4 py-2 rounded-md`}
            >
              <PresentationChartBarIcon className="h-5 w-5" />
              <span>Dashboard</span>
            </Link>

            <div
              onClick={() => handleLinkClick('/user/data-pendaftar')}
              className={`${location.pathname === '/user/data-pendaftar' ? activeClass : inactiveClass} flex items-center gap-3 px-4 py-2 rounded-md cursor-pointer`}
            >
              <UserCircleIcon className="h-5 w-5" />
              <span>Data Pendaftar</span>
            </div>

            {isJalurPrestasi && (
              <Link
                to="/user/nilai"
                className={`${location.pathname === '/user/nilai' ? activeClass : inactiveClass} flex items-center gap-3 px-4 py-2 rounded-md`}
              >
                <CalculatorIcon className="h-5 w-5" />
                <span>Nilai</span>
              </Link>
            )}

            <Link
              to="/user/uploaddoc"
              className={`${location.pathname === '/user/uploaddoc' ? activeClass : inactiveClass} flex items-center gap-3 px-4 py-2 rounded-md`}
            >
              <PhotoIcon className="h-5 w-5" />
              <span>Upload Dokumen</span>
            </Link>

            <Link
              to="/user/ctkbuktidaftar"
              className={`${location.pathname === '/user/ctkbuktidaftar' ? activeClass : inactiveClass} flex items-center gap-3 px-4 py-2 rounded-md`}
            >
              <NewspaperIcon className="h-5 w-5" />
              <span>Cetak Bukti Daftar</span>
            </Link>

            <Link
              to="/user/ctkformulir"
              className={`${location.pathname === '/user/ctkformulir' ? activeClass : inactiveClass} flex items-center gap-3 px-4 py-2 rounded-md`}
            >
              <NewspaperIcon className="h-5 w-5" />
              <span>Cetak Bukti Penerima</span>
            </Link>
          </List>
        </Card>
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #1f2937;
          border-radius: 3px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #4b5563;
          border-radius: 3px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #6b7280;
        }
      `}</style>
    </>
  );
};

export default UserSidebar;
