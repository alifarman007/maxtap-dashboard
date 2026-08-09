const S = ({ children, size = 18, ...rest }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...rest}
  >
    {children}
  </svg>
)

export const Icon = {
  logo: ({ size = 40 }) => (
    <svg width={size} height={size} viewBox="0 0 48 48" className="logo-mark">
      <circle cx="24" cy="24" r="23" fill="#10245e" stroke="#2f7ff5" strokeWidth="2" />
      <path
        d="M24 9c6 8.2 10.5 13.4 10.5 19.4A10.5 10.5 0 1 1 13.5 28.4C13.5 22.4 18 17.2 24 9z"
        fill="#2f7ff5"
      />
      <path
        d="M20 29a4.5 4.5 0 0 0 4.5 4.5"
        stroke="#bcd7ff"
        strokeWidth="2.4"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  ),
  dashboard: (p) => (
    <S {...p}>
      <rect x="3" y="3" width="7" height="9" rx="1.5" />
      <rect x="14" y="3" width="7" height="5" rx="1.5" />
      <rect x="14" y="12" width="7" height="9" rx="1.5" />
      <rect x="3" y="16" width="7" height="5" rx="1.5" />
    </S>
  ),
  live: (p) => (
    <S {...p}>
      <path d="M3 12h4l3-8 4 16 3-8h4" />
    </S>
  ),
  bolt: (p) => (
    <S {...p}>
      <path d="M13 2 3 14h7l-1 8 10-12h-7l1-8z" />
    </S>
  ),
  pump: (p) => (
    <S {...p}>
      <circle cx="12" cy="13" r="6" />
      <circle cx="12" cy="13" r="2" />
      <path d="M12 2v3M8 4l1.5 2M16 4l-1.5 2" />
    </S>
  ),
  waves: (p) => (
    <S {...p}>
      <path d="M2 8c2.5 0 2.5 2 5 2s2.5-2 5-2 2.5 2 5 2 2.5-2 5-2" />
      <path d="M2 14c2.5 0 2.5 2 5 2s2.5-2 5-2 2.5 2 5 2 2.5-2 5-2" />
      <path d="M2 20c2.5 0 2.5 2 5 2s2.5-2 5-2 2.5 2 5 2 2.5-2 5-2" opacity=".5" />
    </S>
  ),
  flow: (p) => (
    <S {...p}>
      <path d="M4 12a8 8 0 0 1 16 0" />
      <path d="M12 12l3.5-3.5" />
      <circle cx="12" cy="12" r="1.6" fill="currentColor" />
      <path d="M2 19h20M5 22h14" opacity=".6" />
    </S>
  ),
  aquifer: (p) => (
    <S {...p}>
      <path d="M3 5h18M3 5v3M21 5v3" />
      <path d="M2 13c2.5 0 2.5 2 5 2s2.5-2 5-2 2.5 2 5 2 2.5-2 5-2" />
      <path d="M2 18c2.5 0 2.5 2 5 2s2.5-2 5-2 2.5 2 5 2 2.5-2 5-2" />
      <path d="M12 5v5m0 0-2-2m2 2 2-2" />
    </S>
  ),
  bell: (p) => (
    <S {...p}>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.7 21a2 2 0 0 1-3.4 0" />
    </S>
  ),
  report: (p) => (
    <S {...p}>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
      <path d="M8 13h2v4H8zM12 11h2v6h-2zM16 14h2v3h-2z" strokeWidth="1.6" />
    </S>
  ),
  device: (p) => (
    <S {...p}>
      <rect x="5" y="2" width="14" height="20" rx="2" />
      <path d="M12 18h.01" />
      <path d="M9 6h6" />
    </S>
  ),
  settings: (p) => (
    <S {...p}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </S>
  ),
  users: (p) => (
    <S {...p}>
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </S>
  ),
  pin: (p) => (
    <S {...p}>
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </S>
  ),
  wifi: (p) => (
    <S {...p}>
      <path d="M5 13a10 10 0 0 1 14 0M8.5 16.5a5 5 0 0 1 7 0" />
      <path d="M12 20h.01" />
    </S>
  ),
  calendar: (p) => (
    <S {...p}>
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </S>
  ),
  clock: (p) => (
    <S {...p}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v6l4 2" />
    </S>
  ),
  user: (p) => (
    <S {...p}>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </S>
  ),
  chevDown: (p) => (
    <S {...p}>
      <path d="m6 9 6 6 6-6" />
    </S>
  ),
  menu: (p) => (
    <S {...p}>
      <path d="M3 6h18M3 12h18M3 18h18" />
    </S>
  ),
  sun: (p) => (
    <S {...p}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </S>
  ),
  moon: (p) => (
    <S {...p}>
      <path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z" />
    </S>
  ),
  play: (p) => (
    <S {...p}>
      <circle cx="12" cy="12" r="10" />
      <path d="m10 8 6 4-6 4V8z" fill="currentColor" stroke="none" />
    </S>
  ),
  stopc: (p) => (
    <S {...p}>
      <circle cx="12" cy="12" r="10" />
      <rect x="9" y="9" width="6" height="6" rx="1" fill="currentColor" stroke="none" />
    </S>
  ),
  check: (p) => (
    <S {...p}>
      <path d="M20 6 9 17l-5-5" />
    </S>
  ),
  checkCircle: (p) => (
    <S {...p}>
      <circle cx="12" cy="12" r="10" />
      <path d="m8.5 12 2.5 2.5 5-5" />
    </S>
  ),
  alert: (p) => (
    <S {...p}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v4M12 16h.01" />
    </S>
  ),
  alertTri: (p) => (
    <S {...p}>
      <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
      <path d="M12 9v4M12 17h.01" />
    </S>
  ),
  infoc: (p) => (
    <S {...p}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4M12 8h.01" />
    </S>
  ),
  search: (p) => (
    <S {...p}>
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </S>
  ),
  eye: (p) => (
    <S {...p}>
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </S>
  ),
  eyeOff: (p) => (
    <S {...p}>
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <path d="m1 1 22 22" />
    </S>
  ),
  logout: (p) => (
    <S {...p}>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="m16 17 5-5-5-5M21 12H9" />
    </S>
  ),
  mail: (p) => (
    <S {...p}>
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-10 5L2 7" />
    </S>
  ),
  phone: (p) => (
    <S {...p}>
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
    </S>
  ),
  help: (p) => (
    <S {...p}>
      <circle cx="12" cy="12" r="10" />
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01" />
    </S>
  ),
  thermometer: (p) => (
    <S {...p}>
      <path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z" />
    </S>
  ),
  activity: (p) => (
    <S {...p}>
      <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
    </S>
  ),
  droplet: (p) => (
    <S {...p}>
      <path d="M12 2.7 6.7 8a7.5 7.5 0 1 0 10.6 0L12 2.7z" />
    </S>
  ),
  download: (p) => (
    <S {...p}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <path d="m7 10 5 5 5-5M12 15V3" />
    </S>
  ),
  refresh: (p) => (
    <S {...p}>
      <path d="M23 4v6h-6M1 20v-6h6" />
      <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
    </S>
  ),
  power: (p) => (
    <S {...p}>
      <path d="M18.36 6.64a9 9 0 1 1-12.73 0" />
      <path d="M12 2v10" />
    </S>
  ),
  gauge: (p) => (
    <S {...p}>
      <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" strokeWidth="1.6" />
      <path d="m14 10 4-4" />
      <path d="M3.34 19a10 10 0 1 1 17.32 0" />
    </S>
  ),
  battery: (p) => (
    <S {...p}>
      <rect x="1" y="6" width="18" height="12" rx="2" />
      <path d="M23 13v-2" />
      <path d="M5 10v4M9 10v4" strokeWidth="1.7" />
    </S>
  ),
  edit: (p) => (
    <S {...p}>
      <path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
    </S>
  ),
  trash: (p) => (
    <S {...p}>
      <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
    </S>
  ),
  plus: (p) => (
    <S {...p}>
      <path d="M12 5v14M5 12h14" />
    </S>
  ),
  shield: (p) => (
    <S {...p}>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </S>
  ),
  tower: (p) => (
    <S {...p}>
      <path d="M8 3h8l1 6H7l1-6z" />
      <path d="M8.5 9 5 21M15.5 9 19 21M7 15h10M3 21h18" />
    </S>
  ),
  sync: (p) => (
    <S {...p}>
      <path d="M21.5 2v6h-6M2.5 22v-6h6" />
      <path d="M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2" />
    </S>
  ),
  map: (p) => (
    <S {...p}>
      <path d="M1 6v16l7-4 8 4 7-4V2l-7 4-8-4-7 4z" />
      <path d="M8 2v16M16 6v16" />
    </S>
  ),
  solar: (p) => (
    <S {...p}>
      <rect x="2" y="8" width="20" height="12" rx="1" />
      <path d="M7 8V6a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2" />
      <path d="M12 8v12M7 12h10M7 16h10" />
    </S>
  ),
  toggle: (p) => (
    <S {...p}>
      <rect x="1" y="5" width="22" height="14" rx="7" />
      <circle cx="16" cy="12" r="4" fill="currentColor" />
    </S>
  ),
}

export default Icon
