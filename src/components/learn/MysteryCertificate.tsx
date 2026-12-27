export function MysteryCertificate({ name }: { name?: string }) {
  return (
    <svg className="mystery" viewBox="0 0 1000 708" aria-hidden="true">
      <rect width="1000" height="708" fill="#fffdf6" />
      <path d="M640 0H1000V708H760C860 520 800 190 640 0Z" fill="#ffbf33" />
      <text x="70" y="110" className="mystery-small">
        Certificate of Completion
      </text>
      {name && (
        <text x="70" y="190" className="mystery-name">
          {name}
        </text>
      )}
      <text x="70" y="500" className="mystery-mark">
        ?
      </text>
      <path d="M70 590H470M70 640H330" stroke="#161a17" strokeWidth="6" strokeLinecap="round" strokeDasharray="2 18" />
      <g fill="none" stroke="#161a17" strokeWidth="16" strokeLinejoin="round" strokeLinecap="round">
        <path d="M600 210H820V300C820 385 770 430 710 430S600 385 600 300Z" fill="#fff3cf" />
        <path d="M600 240H545C540 320 565 355 615 360M820 240H875C880 320 855 355 805 360" />
        <path d="M710 430V505M640 565V505H780V565M610 565H810" />
      </g>
      <text x="710" y="368" textAnchor="middle" className="mystery-cup">
        ?
      </text>
    </svg>
  )
}
