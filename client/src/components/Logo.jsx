export function LogoFull({ iconSize = 40, titleClass = "text-2xl", showTagline = true }) {
  return (
    <div className="flex items-center gap-4">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="flex-shrink-0"
      >
        {/* Camera lens circle */}
        <circle cx="20" cy="20" r="18" stroke="#2563EB" strokeWidth="2" />
        
        {/* Inner circles for lens effect */}
        <circle cx="20" cy="20" r="14" stroke="#2563EB" strokeWidth="1.5" opacity="0.5" />
        <circle cx="20" cy="20" r="10" stroke="#2563EB" strokeWidth="1.5" opacity="0.3" />
        
        {/* Letter H integrated */}
        <g fill="#2563EB">
          {/* Left vertical of H */}
          <rect x="12" y="10" width="2.5" height="20" rx="1.25" />
          
          {/* Right vertical of H */}
          <rect x="25.5" y="10" width="2.5" height="20" rx="1.25" />
          
          {/* Horizontal bar of H */}
          <rect x="12" y="19" width="16" height="2" rx="1" />
        </g>
      </svg>
      <div>
        <h1 className={`font-bold text-primary-500 ${titleClass}`}>HireLens</h1>
        {showTagline && <p className="text-xs text-gray-500">See Beyond The Resume</p>}
      </div>
    </div>
  );
}

export function LogoIcon() {
  return (
    <svg
      width="40"
      height="40"
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="20" cy="20" r="18" stroke="#2563EB" strokeWidth="2" />
      <circle cx="20" cy="20" r="14" stroke="#2563EB" strokeWidth="1.5" opacity="0.5" />
      <circle cx="20" cy="20" r="10" stroke="#2563EB" strokeWidth="1.5" opacity="0.3" />
      <g fill="#2563EB">
        <rect x="12" y="10" width="2.5" height="20" rx="1.25" />
        <rect x="25.5" y="10" width="2.5" height="20" rx="1.25" />
        <rect x="12" y="19" width="16" height="2" rx="1" />
      </g>
    </svg>
  );
}

export function LogoSmall() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="20" cy="20" r="18" stroke="#2563EB" strokeWidth="2" />
      <circle cx="20" cy="20" r="14" stroke="#2563EB" strokeWidth="1.5" opacity="0.5" />
      <circle cx="20" cy="20" r="10" stroke="#2563EB" strokeWidth="1.5" opacity="0.3" />
      <g fill="#2563EB">
        <rect x="12" y="10" width="2.5" height="20" rx="1.25" />
        <rect x="25.5" y="10" width="2.5" height="20" rx="1.25" />
        <rect x="12" y="19" width="16" height="2" rx="1" />
      </g>
    </svg>
  );
}
