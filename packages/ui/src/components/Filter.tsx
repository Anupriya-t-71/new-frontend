import React, { KeyboardEvent, ChangeEvent } from "react";
import { CiSearch } from "react-icons/ci";

export interface FilterProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "onKeyDown"> {
  searchInput?: string;
  handleKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void;
  handleInputChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  filterClassname?: string;
}

export function Filter ({
  searchInput,
  handleKeyDown,
  handleInputChange,
  placeholder,
  filterClassname,
  ...props} : FilterProps) {
  return (
    <div className={`flex items-center flex-1 px-3 ${filterClassname}`}>
      <CiSearch className="w-5 h-5 mr-2 text-info-soft" />

      <input
        type="text"
        placeholder={placeholder}
        value={searchInput}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        className="w-full p-2 outline-none text-sm text-dark"
        {...props}
      />
    </div>
  );
};

export default Filter;