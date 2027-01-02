export interface BrandMarkProps {
  size?: number
  className?: string
  stemColor?: string
  bowlColor?: string
}

export function BrandMark({
  size = 24,
  className,
  stemColor = '#FFFFFF',
  bowlColor = '#00C8F0',
}: BrandMarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path fill={stemColor} d="M12 8H23V56H17L12 51Z" />
      <path fill={bowlColor} d="M23 8H32A19 19 0 0 1 32 46L26 40L26 35H32A8 8 0 0 0 32 19H23Z" />
    </svg>
  )
}
