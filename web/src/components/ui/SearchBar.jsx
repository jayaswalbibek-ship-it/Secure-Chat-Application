// ─────────────────────────────────────────────────────────────
//  SearchBar  — styled search input with clear button
//
//  Props:
//    value       – controlled value
//    onChange    – change handler
//    placeholder?
//    loading?    – shows a spinner instead of search icon
//    onClear?    – called when ✕ is clicked
//    className?
//    autoFocus?
// ─────────────────────────────────────────────────────────────
import React from 'react';
import { IoSearchOutline, IoCloseCircle } from 'react-icons/io5';
import { Spinner } from './Loader';

export default function SearchBar({
  value,
  onChange,
  placeholder = 'Search…',
  loading = false,
  onClear,
  className = '',
  autoFocus = false,
}) {
  return (
    <div className={`relative flex items-center ${className}`}>
      {/* Left icon */}
      <span className="absolute left-3 text-gray-400 dark:text-dark-subtle pointer-events-none">
        {loading
          ? <Spinner size="xs" />
          : <IoSearchOutline size={16} />
        }
      </span>

      <input
        type="search"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className="input pl-9 pr-8 h-9 text-sm"
        aria-label={placeholder}
      />

      {/* Clear button */}
      {value && onClear && (
        <button
          type="button"
          onClick={onClear}
          className="absolute right-2.5 text-gray-400 hover:text-gray-600 dark:hover:text-dark-text transition-colors"
          aria-label="Clear search"
        >
          <IoCloseCircle size={16} />
        </button>
      )}
    </div>
  );
}
