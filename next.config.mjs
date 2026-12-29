/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    // 예전 주소로 저장한 북마크용
    return [{ source: "/gwangju", destination: "/", permanent: false }];
  },
};

export default nextConfig;
