import { Download, FileDown } from 'lucide-react';
import { Product } from '../types';
import { downloadImage, downloadProductImages } from '../lib/export';

interface ExportButtonsProps {
  product: Product;
}

export default function ExportButtons({ product }: ExportButtonsProps) {
  const images = product.images || [];

  if (images.length === 0) {
    return null;
  }

  const handleDownloadAll = () => {
    downloadProductImages(product.name || 'producto', images);
  };

  return (
    <div className="flex gap-2 flex-wrap">
      {images.length === 1 && (
        <button
          type="button"
          onClick={() => downloadImage(images[0], product.name || 'producto')}
          className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm font-medium"
        >
          <Download className="h-4 w-4" />
          <span>Descargar imagen</span>
        </button>
      )}

      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={handleDownloadAll}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm font-medium"
          >
            <FileDown className="h-4 w-4" />
            <span>Descargar todas ({images.length})</span>
          </button>
        </>
      )}
    </div>
  );
}
