import { ChevronDown } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface Option {
    value: string;
    label: string;
}

interface SearchableSelectProps {
    options: Option[];
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    inputClassName?: string;
    error?: string;
    disabled?: boolean;
}

export default function SearchableSelect({
    options,
    value,
    onChange,
    placeholder = 'Pilih...',
    inputClassName = '',
    error,
    disabled = false,
}: SearchableSelectProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [highlightedIndex, setHighlightedIndex] = useState(-1);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const selectedOption = options.find((o) => o.value === value);

    const filteredOptions = search
        ? options.filter((o) => o.label.toLowerCase().includes(search.toLowerCase()))
        : options;

    useEffect(() => {
        function handleClickOutside(e: MouseEvent) {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
        setSearch(e.target.value);
        setIsOpen(true);
        setHighlightedIndex(-1);
    }

    function selectOption(optionValue: string) {
        onChange(optionValue);
        setSearch('');
        setIsOpen(false);
        inputRef.current?.focus();
    }

    function handleKeyDown(e: React.KeyboardEvent) {
        if (!isOpen) return;

        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                setHighlightedIndex((prev) =>
                    prev < filteredOptions.length - 1 ? prev + 1 : 0,
                );
                break;
            case 'ArrowUp':
                e.preventDefault();
                setHighlightedIndex((prev) =>
                    prev > 0 ? prev - 1 : filteredOptions.length - 1,
                );
                break;
            case 'Enter':
                e.preventDefault();
                if (highlightedIndex >= 0 && highlightedIndex < filteredOptions.length) {
                    selectOption(filteredOptions[highlightedIndex].value);
                } else if (filteredOptions.length === 1) {
                    selectOption(filteredOptions[0].value);
                }
                break;
            case 'Escape':
                setIsOpen(false);
                break;
        }
    }

    function handleInputFocus() {
        if (!isOpen) {
            setIsOpen(true);
        }
        if (!selectedOption) {
            setSearch('');
        }
    }

    function handleToggle() {
        if (disabled) return;
        if (isOpen) {
            setIsOpen(false);
        } else {
            setIsOpen(true);
            setSearch('');
            inputRef.current?.focus();
        }
    }

    return (
        <div ref={wrapperRef} className="relative">
            <div
                className={`flex cursor-pointer items-center ${disabled ? 'opacity-50' : ''}`}
                onClick={handleToggle}
            >
                <input
                    ref={inputRef}
                    type="text"
                    value={isOpen ? search : (selectedOption?.label ?? '')}
                    onChange={handleInputChange}
                    onFocus={handleInputFocus}
                    onKeyDown={handleKeyDown}
                    placeholder={placeholder}
                    disabled={disabled}
                    readOnly={!isOpen}
                    className={`${inputClassName || 'border-input bg-background flex h-10 w-full rounded-lg border px-3 py-2 text-base transition-all outline-hidden'} cursor-pointer pr-8 ${!isOpen ? 'select-none' : ''}`}
                    role="combobox"
                    aria-expanded={isOpen}
                    aria-autocomplete="list"
                    autoComplete="off"
                />
                <ChevronDown
                    className={`text-muted-foreground pointer-events-none absolute right-3 size-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                />
            </div>
            {error && (
                <p className="text-error mt-1 text-xs">{error}</p>
            )}
            {isOpen && (
                <div className="absolute z-50 mt-1 max-h-60 w-full min-w-[300px] overflow-auto rounded-md border border-input bg-background shadow-lg">
                    {filteredOptions.length > 0 ? (
                        filteredOptions.map((option, index) => (
                            <div
                                key={option.value}
                                className={`cursor-pointer px-3 py-2 text-sm transition-colors ${
                                    index === highlightedIndex
                                        ? 'bg-accent text-accent-foreground'
                                        : 'hover:bg-accent hover:text-accent-foreground'
                                } ${option.value === value ? 'bg-primary/5 font-medium text-primary' : ''}`}
                                onClick={() => selectOption(option.value)}
                                onMouseEnter={() => setHighlightedIndex(index)}
                            >
                                {option.label}
                            </div>
                        ))
                    ) : (
                        <div className="text-muted-foreground px-3 py-2 text-sm">Tidak ada hasil</div>
                    )}
                </div>
            )}
        </div>
    );
}
