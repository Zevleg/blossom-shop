import ImageNotSupportedOutlined from '@mui/icons-material/ImageNotSupportedOutlined'
import { Box } from '@mui/material'
import { useState } from 'react'

interface ProductImageProps {
  src: string | null
  alt: string
  height?: number | string
}

export function ProductImage({ src, alt, height = 180 }: ProductImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)

  if (!src || failedSrc === src) {
    return (
      <Box
        role="img"
        aria-label={`${alt} (no image available)`}
        sx={{
          height,
          display: 'grid',
          placeItems: 'center',
          bgcolor: 'action.hover',
          color: 'text.disabled',
        }}
      >
        <ImageNotSupportedOutlined fontSize="large" />
      </Box>
    )
  }

  return (
    <Box
      component="img"
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailedSrc(src)}
      sx={{ width: '100%', height, objectFit: 'cover', display: 'block' }}
    />
  )
}
