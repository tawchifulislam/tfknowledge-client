import { ImageResponse } from 'next/og';

export const alt = 'Thirsty for Knowledge';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#0A3B2C',
      }}
    >
      <div
        style={{
          fontSize: 72,
          fontWeight: 600,
          color: '#F2F5F1',
          textAlign: 'center',
        }}
      >
        Thirsty for Knowledge
      </div>
      <div style={{ fontSize: 30, color: '#BFEADB', marginTop: 22 }}>
        History and literature from Bangladesh
      </div>
    </div>,
    { ...size },
  );
}
