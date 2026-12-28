'use client';

import { Document, Page, pdfjs } from 'react-pdf';

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

export default function PdfPreview({
  file,
  onRatio,
}: {
  file: string;
  onRatio: (ratio: number) => void;
}) {
  return (
    <Document file={file} loading="" error="Preview unavailable">
      <Page
        pageNumber={1}
        width={800}
        renderTextLayer={false}
        renderAnnotationLayer={false}
        onLoadSuccess={(page) => onRatio(page.originalWidth / page.originalHeight)}
        className="!min-w-0 !min-h-0 [&_canvas]:!w-full [&_canvas]:!h-auto"
      />
    </Document>
  );
}