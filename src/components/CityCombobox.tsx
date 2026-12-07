"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { ChevronDown, MapPin, PencilLine } from "lucide-react";
import clsx from "clsx";
import { useT } from "@/lib/i18n";

type MenuItem =
  | { kind: "city"; city: string }
  | { kind: "typed"; city: string }
  | { kind: "other" };

export default function CityCombobox({
  value,
  onChange,
  options,
  placeholder,
  disabled = false,
  variant = "form",
  className,
  inputClassName,
}: {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  disabled?: boolean;
  variant?: "form" | "inline";
  className?: string;
  inputClassName?: string;
}) {
  const t = useT();
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [customMode, setCustomMode] = useState(false);
  const customModeRef = useRef(false);
  const listRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);

  const filtered = useMemo(() => {
    const q = value.trim().toLowerCase();
    if (!q) return options;
    const starts = options.filter((city) => city.toLowerCase().startsWith(q));
    const contains = options.filter(
      (city) =>
        !city.toLowerCase().startsWith(q) && city.toLowerCase().includes(q)
    );
    return [...starts, ...contains];
  }, [options, value]);

  /** Route cities, then "Use <typed text>" for an unlisted place, then "Other place". */
  const items = useMemo<MenuItem[]>(() => {
    const typed = value.trim();
    const list: MenuItem[] = filtered.map((city) => ({ kind: "city", city }));
    const exact = options.some((city) => city.toLowerCase() === typed.toLowerCase());
    if (typed.length >= 2 && !exact) list.unshift({ kind: "typed", city: typed });
    if (!typed) list.push({ kind: "other" });
    return list;
  }, [filtered, options, value]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  useEffect(() => {
    setHighlight(0);
  }, [value, open]);

  useEffect(() => {
    if (!open || !listRef.current) return;
    const menu = listRef.current;
    const el = menu.querySelector<HTMLElement>(`[data-index="${highlight}"]`);
    if (!el) return;
    const top = el.offsetTop;
    const bottom = top + el.offsetHeight;
    if (top < menu.scrollTop) menu.scrollTop = top;
    else if (bottom > menu.scrollTop + menu.clientHeight) {
      menu.scrollTop = bottom - menu.clientHeight;
    }
  }, [highlight, open]);

  function pick(city: string) {
    onChange(city);
    setOpen(false);
  }

  function choose(item: MenuItem) {
    if (item.kind === "other") {
      onChange("");
      customModeRef.current = true;
      setCustomMode(true);
      setOpen(false);
      inputRef.current?.focus();
      return;
    }
    pick(item.city);
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setHighlight((i) => Math.min(i + 1, Math.max(items.length - 1, 0)));
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      setHighlight((i) => Math.max(i - 1, 0));
      return;
    }
    if (e.key === "Enter" && open && items[highlight]) {
      e.preventDefault();
      choose(items[highlight]);
      return;
    }
    if (e.key === "Escape") {
      setOpen(false);
    }
  }

  const isForm = variant === "form";

  return (
    <div
      ref={rootRef}
      className={clsx(
        "city-combobox",
        open && "city-combobox-open",
        isForm ? "city-combobox--form" : "city-combobox--inline",
        className
      )}
    >
      <div className="city-combobox-control">
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          autoComplete="off"
          value={value}
          disabled={disabled}
          placeholder={customMode ? t("city.typeHere") : placeholder}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            if (!customModeRef.current) setOpen(true);
          }}
          onClick={() => setOpen(true)}
          onBlur={() => {
            customModeRef.current = false;
            setCustomMode(false);
          }}
          onKeyDown={onKeyDown}
          className={clsx(
            isForm ? "book-cab-input city-combobox-input" : "city-combobox-input-inline",
            inputClassName
          )}
        />
        <button
          type="button"
          tabIndex={-1}
          aria-label="Toggle city list"
          disabled={disabled}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => setOpen((v) => !v)}
          className={clsx("city-combobox-chevron", open && "city-combobox-chevron-open")}
        >
          <ChevronDown className="h-4 w-4" strokeWidth={2.4} />
        </button>
      </div>

      {open && items.length > 0 ? (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          className="city-combobox-menu"
        >
          {items.map((item, index) => {
            const focused = index === highlight;
            const active =
              item.kind === "city" && item.city.toLowerCase() === value.trim().toLowerCase();
            const label =
              item.kind === "other"
                ? t("city.other")
                : item.kind === "typed"
                  ? t("city.useTyped", { place: item.city })
                  : item.city;
            const Icon = item.kind === "city" ? MapPin : PencilLine;
            return (
              <li
                key={item.kind === "other" ? "__other" : `${item.kind}:${item.city}`}
                role="option"
                aria-selected={active}
                data-index={index}
              >
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setHighlight(index)}
                  onClick={() => choose(item)}
                  className={clsx(
                    "city-combobox-option",
                    (active || focused) && "city-combobox-option-active",
                    item.kind !== "city" && "font-semibold text-brand"
                  )}
                >
                  <Icon className="city-combobox-option-icon" strokeWidth={2.2} />
                  <span>{label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
