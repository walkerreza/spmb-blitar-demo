import { FaFacebook, FaTwitter, FaGoogle, FaEnvelope, FaPhone, FaInstagram } from 'react-icons/fa';
import React from 'react';

const Header = () => {
  return (
    <div className="bg-gray-100 py-2">
      <div className="container mx-auto px-4">
        {/* Header untuk desktop */}
        <div className="hidden md:flex flex-row justify-between items-center text-sm">
          {/* Bagian kiri - Informasi kontak */}
          <div className="flex items-center">
            {/* Email */}
            <div className="flex items-center mr-3">
              <FaEnvelope className="text-blue-600 mr-1" />
              <span className="mr-1">Email:</span>
              <a href="mailto:dispendik@blitarkab.go.id" className="text-blue-600 hover:text-blue-800">
                dispendik@blitarkab.go.id
              </a>
            </div>
            
            {/* Telepon */}
            <div className="flex items-center">
              <FaPhone className="text-blue-600 mr-1" />
              <span className="mr-1">Telepon:</span>
              <a href="tel:(0342) 800 608" className="text-blue-600 hover:text-blue-800">
                (0342) 800 608
              </a>
            </div>
          </div>
          
          {/* Bagian kanan - Media sosial */}
          <div className="flex space-x-4">
            <a href="https://www.facebook.com/dispendikkabblitar/" className="text-blue-600 hover:text-blue-800">
              <FaFacebook size={20} />
            </a>
            <a href="https://www.instagram.com/dispendik.blitarkab/" className="text-pink-600 hover:text-pink-800">
              <FaInstagram size={20} />
            </a>
            <a href="https://dispendik.blitarkab.go.id/" className="text-red-500 hover:text-red-700">
              <FaGoogle size={20} />
            </a>
          </div>
        </div>

        {/* Header untuk mobile */}
        <div className="md:hidden flex flex-col items-center text-sm">
          {/* Baris pertama - Email dan Telepon */}
          <div className="flex flex-row justify-center items-center mb-1 w-full">
            {/* Email */}
            <div className="flex items-center mr-2">
              <FaEnvelope className="text-blue-600 mr-1" />
              <span className="mr-1 text-xs">Email:</span>
              <a href="mailto:dispendik@blitarkab.go.id" className="text-blue-600 hover:text-blue-800 text-[10px] truncate max-w-[120px]">
                dispendik@blitarkab.go.id
              </a>
            </div>
            
            {/* Telepon */}
            <div className="flex items-center">
              <FaPhone className="text-blue-600 mr-1" />
              <span className="mr-1 text-xs">Telepon:</span>
              <a href="tel:(0342) 800 608" className="text-blue-600 hover:text-blue-800 text-[10px]">
                (0342) 800 608
              </a>
            </div>
          </div>
          
          {/* Baris kedua - Media sosial */}
          <div className="flex space-x-4 mt-1">
            <a href="https://www.facebook.com/dispendikkabblitar/" className="text-blue-600 hover:text-blue-800">
              <FaFacebook size={14} />
            </a>
            <a href="https://www.instagram.com/dispendik.blitarkab/" className="text-pink-600 hover:text-pink-800">
              <FaInstagram size={14} />
            </a>
            <a href="https://dispendik.blitarkab.go.id/" className="text-red-500 hover:text-red-700">
              <FaGoogle size={14} />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Header;