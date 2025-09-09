import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { HiOutlineHashtag, HiOutlineHome, HiOutlineMenu, HiOutlinePhotograph, HiOutlineUserGroup } from 'react-icons/hi';
import { RiCloseLine } from 'react-icons/ri';
import { useSelector, useDispatch } from 'react-redux';
import { useLogoutMutation } from '../redux/services/authApi';
import { setCredentials } from '../redux/features/authSlice';

import { logo } from '../assets';

const links = [
  { name: 'Discover', to: '/', icon: HiOutlineHome },
  { name: 'Around You', to: '/around-you', icon: HiOutlinePhotograph },
  { name: 'Top Artists', to: '/top-artists', icon: HiOutlineUserGroup },
  { name: 'Top Charts', to: '/top-charts', icon: HiOutlineHashtag },
];

const NavLinks = ({ handleClick }) => (
  <div className="mt-10">
    {links.map((item) => (
      <NavLink
        key={item.name}
        to={item.to}
        className="flex flex-row justify-start items-center my-8 text-sm font-medium text-gray-400 hover:text-cyan-400"
        onClick={() => handleClick && handleClick()}
      >
        <item.icon className="w-6 h-6 mr-2" />
        {item.name}
      </NavLink>
    ))}
  </div>
);

const Sidebar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const auth = useSelector((state) => state.auth || {});
  const user = auth.user;
  const isAuthenticated = auth.isAuthenticated;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [logout] = useLogoutMutation();

  const handleLogout = async () => {
    await logout();
    dispatch(setCredentials(null));
    navigate('/login');
  };

  return (
    <>
      <div className="md:flex hidden flex-col w-[240px] py-10 px-4 bg-[#191624]">
        <img src={logo} alt="logo" className="w-full h-14 object-contain" />
        <NavLinks />
        {isAuthenticated && (
          <NavLink to="/liked-songs" className="flex flex-row justify-start items-center my-8 text-sm font-medium text-cyan-400 hover:text-white">
            <span className="w-6 h-6 mr-2">💖</span> Liked Songs
          </NavLink>
        )}
        {!user ? (
          <div className="mt-10 flex flex-col gap-2">
            <NavLink to="/login" className="text-cyan-400 hover:text-white text-center py-2 rounded bg-gray-800">Login</NavLink>
            <NavLink to="/signup" className="text-cyan-400 hover:text-white text-center py-2 rounded bg-gray-800">Sign Up</NavLink>
          </div>
        ) : (
          <button onClick={handleLogout} className="mt-10 text-cyan-400 hover:text-white text-center py-2 rounded bg-gray-800">Logout</button>
        )}
      </div>

      {/* Mobile sidebar */}
      <div className="absolute md:hidden block top-6 right-3">
        {!mobileMenuOpen ? (
          <HiOutlineMenu className="w-6 h-6 mr-2 text-white" onClick={() => setMobileMenuOpen(true)} />
        ) : (
          <RiCloseLine className="w-6 h-6 mr-2 text-white" onClick={() => setMobileMenuOpen(false)} />
        )}
      </div>

      <div className={`absolute top-0 h-screen w-2/3 bg-gradient-to-tl from-white/10 to-[#483D8B] backdrop-blur-lg z-10 p-6 md:hidden smooth-transition ${mobileMenuOpen ? 'left-0' : '-left-full'}`}>
        <img src={logo} alt="logo" className="w-full h-14 object-contain" />
        <NavLinks handleClick={() => setMobileMenuOpen(false)} />
        {isAuthenticated && (
          <NavLink to="/liked-songs" className="flex flex-row justify-start items-center my-8 text-sm font-medium text-cyan-400 hover:text-white">
            <span className="w-6 h-6 mr-2">💖</span> Liked Songs
          </NavLink>
        )}
        {!user ? (
          <div className="mt-10 flex flex-col gap-2">
            <NavLink to="/login" className="text-cyan-400 hover:text-white text-center py-2 rounded bg-gray-800">Login</NavLink>
            <NavLink to="/signup" className="text-cyan-400 hover:text-white text-center py-2 rounded bg-gray-800">Sign Up</NavLink>
          </div>
        ) : (
          <button onClick={handleLogout} className="mt-10 text-cyan-400 hover:text-white text-center py-2 rounded bg-gray-800">Logout</button>
        )}
      </div>
    </>
  );
};

export default Sidebar;
