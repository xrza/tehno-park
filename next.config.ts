import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Значок Next.js в режиме разработки по умолчанию слева внизу и перекрывает контент
  devIndicators: { position: "bottom-right" },
  images: {
    // 90 — для фото помещений: при 75 на интерьерах заметны артефакты сжатия
    qualities: [75, 90],
  },
};

export default nextConfig;
