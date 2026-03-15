import qrcode from 'qrcode-terminal';

export function generateQr(url: string, small: boolean = false) {
  qrcode.generate(url, { small }, (asciiArt) => {
    console.log('\n' + asciiArt + '\n');
    console.log(`Scan this QR code with the FlutterLink Runtime App`);
    console.log(`Or manually connect to: ${url}\n`);
  });
}
