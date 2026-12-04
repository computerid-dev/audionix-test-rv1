/**
 * Interval yang dijalankan dari Web Worker.
 *
 * setInterval di thread utama dibatasi browser saat tab/app tidak terlihat (bisa jadi
 * 1 kali per detik, bahkan per menit). Akibatnya progress lagu, pemulihan putar, dan
 * gambar video mengambang ikut berhenti. Timer di Worker tidak dibatasi seketat itu,
 * jadi dipakai untuk semua yang harus tetap jalan di latar belakang.
 * Kalau Worker tidak tersedia, otomatis pakai setInterval biasa.
 */
export function createBackgroundInterval(callback: () => void, ms: number): () => void {
  let stopped = false;
  let fallbackId: ReturnType<typeof setInterval> | null = null;
  let worker: Worker | null = null;
  let blobUrl: string | null = null;

  const startFallback = () => {
    if (stopped || fallbackId !== null) return;
    fallbackId = setInterval(callback, ms);
  };

  try {
    if (
      typeof Worker === 'undefined' ||
      typeof Blob === 'undefined' ||
      typeof URL === 'undefined' ||
      typeof URL.createObjectURL !== 'function'
    ) {
      startFallback();
    } else {
      const source =
        "let id=null;self.onmessage=function(e){clearInterval(id);if(e.data==='stop')return;" +
        'id=setInterval(function(){self.postMessage(1)},e.data)};';
      blobUrl = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
      worker = new Worker(blobUrl);
      worker.onmessage = () => {
        if (!stopped) callback();
      };
      worker.onerror = () => {
        worker?.terminate();
        worker = null;
        startFallback();
      };
      worker.postMessage(ms);
    }
  } catch {
    startFallback();
  }

  return () => {
    stopped = true;
    if (fallbackId !== null) clearInterval(fallbackId);
    if (worker) {
      try {
        worker.postMessage('stop');
      } catch {
        // ignore
      }
      worker.terminate();
    }
    if (blobUrl) URL.revokeObjectURL(blobUrl);
  };
}
