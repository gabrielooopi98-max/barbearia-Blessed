export function Titulo({ children, como: Elemento = 'h2', className = '' }) {
  return <Elemento className={`titulo ${className}`}>{children}</Elemento>
}
