/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Allow images from ANY https hostname.
    // This is the permanent fix — no more "hostname not configured" errors
    // regardless of where images come from (Unsplash, Pinterest, UploadThing,
    // YouTube, Supabase Storage, Cloudinary, etc.)
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',   
      },
      {
        protocol: 'http',
        hostname: '**',   
      },
    ],
  },
}

module.exports = nextConfig