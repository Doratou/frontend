import { QRCodeSVG } from 'qrcode.react';
import telegramIcon from '@/assets/profile/telegram.svg';

export interface TelegramQrCodeProps {
  value: string;
  size: number;
  logoSize: number;
}

export function TelegramQrCode({ value, size, logoSize }: TelegramQrCodeProps) {
  return (
    <QRCodeSVG
      value={value}
      size={size}
      level="H"
      bgColor="#FFFFFF"
      fgColor="#1E1B4B"
      imageSettings={{
        src: telegramIcon,
        height: logoSize,
        width: logoSize,
        excavate: true,
      }}
    />
  );
}
