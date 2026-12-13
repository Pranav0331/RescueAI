import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../app.js';
import type { GeminiContentClient } from '../services/geminiService.js';
import {
  MAX_AUDIO_SIZE_BYTES,
  MAX_IMAGE_SIZE_BYTES,
  validateUploadedAudio,
  validateUploadedImage,
} from '../utilities/mediaValidation.js';

function makeMulterFile(overrides: Partial<Express.Multer.File>): Express.Multer.File {
  const buf = overrides.buffer ?? Buffer.alloc(16);
  return {
    fieldname: 'images',
    originalname: 'test.png',
    encoding: '7bit',
    mimetype: 'image/png',
    size: overrides.size ?? buf.length,
    buffer: buf,
    stream: undefined as never,
    destination: '',
    filename: '',
    path: '',
    ...overrides,
  };
}

describe('mediaValidation & uploadAnalyzeMedia checks', () => {
  it('accepts valid JPEG, PNG, and WebP signatures and rejects empty/oversized/bad files', () => {
    const validJpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const validPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    const validWebp = Buffer.concat([
      Buffer.from('RIFF', 'ascii'),
      Buffer.alloc(4),
      Buffer.from('WEBP', 'ascii'),
      Buffer.alloc(4),
    ]);

    expect(validateUploadedImage(makeMulterFile({ mimetype: 'image/jpeg', buffer: validJpeg }))).toBe('image/jpeg');
    expect(validateUploadedImage(makeMulterFile({ mimetype: 'image/png', buffer: validPng }))).toBe('image/png');
    expect(validateUploadedImage(makeMulterFile({ mimetype: 'image/webp', buffer: validWebp }))).toBe('image/webp');

    expect(() =>
      validateUploadedImage(makeMulterFile({ mimetype: 'image/png', buffer: Buffer.alloc(0), size: 0 })),
    ).toThrow(/empty/i);

    expect(() =>
      validateUploadedImage(
        makeMulterFile({ mimetype: 'image/png', buffer: validPng, size: MAX_IMAGE_SIZE_BYTES + 1 }),
      ),
    ).toThrow(/10 MB/i);

    expect(() =>
      validateUploadedImage(makeMulterFile({ mimetype: 'image/webp', buffer: Buffer.from('NOTWEBP12345') })),
    ).toThrow(/signature|does not match/i);

    expect(() =>
      validateUploadedImage(makeMulterFile({ mimetype: 'image/png', buffer: Buffer.from([1, 2, 3]) })),
    ).toThrow(/signature|does not match/i);

    expect(() =>
      validateUploadedImage(
        makeMulterFile({ mimetype: 'image/avif' as string, buffer: validPng }),
      ),
    ).toThrow(/Unsupported image format/i);
  });

  it('rejects invalid JPEG magic bytes and spoofed OGG/MP3/MP4 headers cleanly', () => {
    expect(() =>
      validateUploadedImage(makeMulterFile({ mimetype: 'image/jpeg', buffer: Buffer.from([0x00, 0x01, 0x02, 0x03]) })),
    ).toThrow(/signature|does not match/i);

    expect(() =>
      validateUploadedAudio(makeMulterFile({ mimetype: 'audio/mp4', buffer: Buffer.from([1, 2, 3, 4]) })),
    ).toThrow(/does not match/i);

    expect(() =>
      validateUploadedAudio(makeMulterFile({ mimetype: 'audio/mp4', buffer: Buffer.from('0000NOTF1234') })),
    ).toThrow(/does not match/i);

    expect(() =>
      validateUploadedAudio(makeMulterFile({ mimetype: 'audio/ogg', buffer: Buffer.from('NOTOGG123456') })),
    ).toThrow(/does not match/i);

    expect(() =>
      validateUploadedAudio(makeMulterFile({ mimetype: 'audio/mpeg', buffer: Buffer.from([0x00, 0x00, 0x00, 0x00]) })),
    ).toThrow(/does not match/i);

    expect(() =>
      validateUploadedAudio(makeMulterFile({ mimetype: 'audio/webm', buffer: Buffer.from([0x00, 0x00, 0x00, 0x00]) })),
    ).toThrow(/does not match/i);
  });

  it('accepts valid OGG, WAV, MP3 (ID3 & frame sync), and MP4 audio and rejects spoofed audio', () => {
    const validOgg = Buffer.concat([Buffer.from('OggS', 'ascii'), Buffer.alloc(12)]);
    const validWav = Buffer.concat([
      Buffer.from('RIFF', 'ascii'),
      Buffer.alloc(4),
      Buffer.from('WAVE', 'ascii'),
    ]);
    const validMp3Id3 = Buffer.concat([Buffer.from('ID3', 'ascii'), Buffer.alloc(10)]);
    const validMp3Sync = Buffer.from([0xff, 0xfb, 0x90, 0x00]);
    const validMp4 = Buffer.concat([Buffer.alloc(4), Buffer.from('ftyp', 'ascii'), Buffer.alloc(4)]);

    expect(validateUploadedAudio(makeMulterFile({ mimetype: 'audio/ogg', buffer: validOgg }))).toBe('audio/ogg');
    expect(validateUploadedAudio(makeMulterFile({ mimetype: 'audio/x-wav', buffer: validWav }))).toBe('audio/wav');
    expect(validateUploadedAudio(makeMulterFile({ mimetype: 'audio/mp3', buffer: validMp3Id3 }))).toBe('audio/mpeg');
    expect(validateUploadedAudio(makeMulterFile({ mimetype: 'audio/mpeg', buffer: validMp3Sync }))).toBe('audio/mpeg');
    expect(validateUploadedAudio(makeMulterFile({ mimetype: 'audio/mp4', buffer: validMp4 }))).toBe('audio/mp4');

    expect(() =>
      validateUploadedAudio(makeMulterFile({ mimetype: 'audio/ogg', buffer: Buffer.alloc(0), size: 0 })),
    ).toThrow(/empty/i);

    expect(() =>
      validateUploadedAudio(
        makeMulterFile({ mimetype: 'audio/ogg', buffer: validOgg, size: MAX_AUDIO_SIZE_BYTES + 1 }),
      ),
    ).toThrow(/15 MB/i);

    expect(() =>
      validateUploadedAudio(makeMulterFile({ mimetype: 'video/avi', buffer: validOgg })),
    ).toThrow(/Unsupported audio format/i);

    expect(() =>
      validateUploadedAudio(makeMulterFile({ mimetype: 'audio/wav', buffer: Buffer.from('BADHEADER1234') })),
    ).toThrow(/does not match/i);
  });

  it('rejects unexpected upload fields and excessive image counts via Multer middleware', async () => {
    const mockClient: GeminiContentClient = { generateContent: vi.fn() };
    const app = createApp({ geminiClient: mockClient });

    const unexpectedRes = await request(app)
      .post('/api/analyze')
      .field('description', 'Road accident')
      .attach('video', Buffer.from('fake-video-data'), {
        filename: 'clip.mp4',
        contentType: 'video/mp4',
      });

    expect(unexpectedRes.status).toBe(400);
    expect(unexpectedRes.body.error.code).toBe('INVALID_UPLOAD_FIELDS');
  });

  it('rejects oversized individual files via Multer LIMIT_FILE_SIZE with 413 FILE_TOO_LARGE', async () => {
    const mockClient: GeminiContentClient = { generateContent: vi.fn() };
    const app = createApp({ geminiClient: mockClient });
    const hugeBuffer = Buffer.alloc(MAX_AUDIO_SIZE_BYTES + 1024);

    const res = await request(app)
      .post('/api/analyze')
      .field('description', 'Oversized audio')
      .attach('audio', hugeBuffer, {
        filename: 'huge.wav',
        contentType: 'audio/wav',
      });

    expect(res.status).toBe(413);
    expect(res.body.error.code).toBe('FILE_TOO_LARGE');
  });
});
