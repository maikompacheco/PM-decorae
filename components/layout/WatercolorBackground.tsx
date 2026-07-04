export default function WatercolorBackground() {
    return (
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
            <svg
                viewBox="0 0 800 400"
                xmlns="http://www.w3.org/2000/svg"
                className="absolute inset-0 h-full w-full"
                preserveAspectRatio="xMidYMid slice"
            >
                <defs>
                    <filter id="blur1">
                        <feGaussianBlur stdDeviation="40" />
                    </filter>
                    <filter id="blur2">
                        <feGaussianBlur stdDeviation="55" />
                    </filter>
                </defs>
                <ellipse cx="150" cy="100" rx="220" ry="160" fill="#F4C2C2" opacity="0.35" filter="url(#blur1)" />
                <ellipse cx="650" cy="300" rx="200" ry="140" fill="#B2C9AD" opacity="0.30" filter="url(#blur2)" />
                <ellipse cx="400" cy="200" rx="180" ry="120" fill="#E8D5B7" opacity="0.20" filter="url(#blur1)" />
            </svg>
        </div>
    )
}
