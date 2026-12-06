/* @proprietary license */

import { ImageResponse } from 'next/og';
import type { ReactNode } from 'react';
import type { ImageResponseOptions } from 'next/server';
import { getDocsSiteOrigin } from '@/lib/utils/metadata';
import { loadPublicAsset } from '@/lib/og/load-public-asset';

export interface GenerateProps {
  title: ReactNode;
  description?: ReactNode;
}

type OgFonts = {
  regular: ArrayBuffer;
  bold: ArrayBuffer;
};

let fontsPromise: Promise<OgFonts> | null = null;

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

function loadOgFonts(): Promise<OgFonts> {
  if (!fontsPromise) {
    const origin = getDocsSiteOrigin();
    fontsPromise = Promise.all([
      loadPublicAsset('/fonts/Inter-Regular.ttf', origin),
      loadPublicAsset('/fonts/Inter-SemiBold.ttf', origin),
    ])
      .then(([regular, bold]) => ({
        regular: toArrayBuffer(regular),
        bold: toArrayBuffer(bold),
      }))
      .catch((error: unknown) => {
        fontsPromise = null;
        throw error;
      });
  }
  return fontsPromise;
}

export async function generateOGImage(
  options: GenerateProps & Partial<ImageResponseOptions>,
): Promise<ImageResponse> {
  const { title, description, ...rest } = options;
  const { regular, bold } = await loadOgFonts();

  return new ImageResponse(
    generate({
      title,
      description,
    }),
    {
      width: 1200,
      height: 630,
      fonts: [
        {
          name: 'Inter',
          data: regular,
          weight: 400,
        },
        {
          name: 'Inter',
          data: bold,
          weight: 600,
        },
      ],
      ...rest,
    },
  );
}

function generate({ title, description }: GenerateProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        width: '100%',
        height: '100%',
        color: 'white',
        backgroundColor: 'rgb(10,10,10)',
        fontFamily: 'Inter',
        padding: '4.5rem 5rem',
      }}
    >
      <p
        style={{
          fontFamily: 'Inter',
          fontWeight: 600,
          fontSize: '64px',
          lineHeight: 1.15,
          margin: 0,
          letterSpacing: '-0.02em',
        }}
      >
        {title}
      </p>
      {description ? (
        <p
          style={{
            fontFamily: 'Inter',
            fontWeight: 400,
            fontSize: '28px',
            lineHeight: 1.4,
            color: 'rgba(240,240,240,0.65)',
            margin: '1.25rem 0 0 0',
            maxWidth: '920px',
          }}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
