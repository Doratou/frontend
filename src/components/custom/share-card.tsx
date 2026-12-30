import { useRef } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { ShareFiles } from './share-files';

export function ShareCard({
  title,
  lines,
  url,
}: {
  title: string;
  lines: string[];
  url?: string;
}) {
  const qr = useRef<HTMLCanvasElement>(null);
  async function prepare() {
    const canvas = document.createElement('canvas');
    canvas.width = 960;
    canvas.height = 260 + lines.length * 80 + (url ? 400 : 0);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error();
    ctx.fillStyle = '#fffcf8';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#5147a3';
    const family = getComputedStyle(document.body).fontFamily;
    ctx.font = 'bold 48px ' + family;
    ctx.fillText('دوراتو', 480, 80);
    ctx.fillStyle = '#25205d';
    ctx.font = 'bold 42px ' + family;
    ctx.fillText(title, 480, 170, 860);
    ctx.font = '36px ' + family;
    lines.forEach((line, i) => ctx.fillText(line, 480, 250 + i * 80, 860));
    if (url) {
      if (!qr.current) throw new Error();
      ctx.drawImage(qr.current, 280, canvas.height - 440, 400, 400);
    }
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('PNG encoding failed'))),
        'image/png',
      ),
    );
    return [
      new File([blob], url ? 'dorato-invite.png' : 'dorato-report.png', {
        type: blob.type,
      }),
    ];
  }
  return (
    <ShareFiles
      label={url ? 'اشتراک کارت دعوت' : 'اشتراک تصویر گزارش'}
      key={JSON.stringify([title, lines, url])}
      prepare={prepare}
    >
      <div className="grid justify-items-center gap-3 rounded-xl bg-secondary-10 p-4 text-center text-secondary-80">
        <strong>{title}</strong>
        {lines.map((line, index) => (
          <p key={index} className="break-all">
            {line}
          </p>
        ))}
        {url && (
          <QRCodeCanvas
            ref={qr}
            size={400}
            marginSize={4}
            className="max-w-full"
            style={{ width: 160, height: 'auto' }}
            value={url}
          />
        )}
      </div>
    </ShareFiles>
  );
}
