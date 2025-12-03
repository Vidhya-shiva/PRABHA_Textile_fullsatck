// src/components/Auth/Input.jsx
import React from "react";

const Input = ({ icon: Icon, ...props }) => {
  return (
    <div className='relative mb-6'>
      <div className='absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none'>
        <Icon className='size-5 text-indigo-500' />
      </div>
      <input
        {...props}
        className='w-full pl-10 pr-3 py-2 bg-gray-100 bg-opacity-50 rounded-lg border-2 border-indigo-500 focus:border-indigo-500 focus:ring-indigo-500 text-black placeholder-gray-400 transition duration-200'
      />
    </div>
  );
};

export default Input;