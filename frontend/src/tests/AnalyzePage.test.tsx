import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AnalyzePage } from '../pages/AnalyzePage';

describe('AnalyzePage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('validates empty submissions and renders demonstration results when valid', async () => {
    const onReportGenerated = vi.fn();
    render(
      <AnalyzePage
        onReportGenerated={onReportGenerated}
        onNavigate={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Analyze Emergency/i }));

    expect(
      screen.getByText(/Provide an emergency description, or attach an image or voice recording\./i),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Flood' }));
    fireEvent.click(screen.getByRole('button', { name: /Analyze Emergency/i }));

    await waitFor(
      () => {
        expect(
          screen.getByText(/Demonstration Analysis Output \(Phase 2 UI Preview\)/i),
        ).toBeInTheDocument();
      },
      { timeout: 2500 },
    );

    expect(screen.getByText('High Urgency')).toBeInTheDocument();
    expect(screen.getByText('Structured Emergency Report Preview')).toBeInTheDocument();
    expect(onReportGenerated).toHaveBeenCalledTimes(1);
  });

  it('supports image upload preview and removal', () => {
    const createObjectUrlSpy = vi
      .spyOn(URL, 'createObjectURL')
      .mockReturnValue('blob:mock-preview-url');
    const revokeObjectUrlSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

    render(
      <AnalyzePage
        onReportGenerated={vi.fn()}
        onNavigate={vi.fn()}
      />,
    );

    const fileInput = screen.getByLabelText(/Scene Images & Screenshots/i);
    const mockFile = new File(['image-bytes'], 'flood-street.png', { type: 'image/png' });

    fireEvent.change(fileInput, { target: { files: [mockFile] } });

    expect(createObjectUrlSpy).toHaveBeenCalledTimes(1);
    expect(screen.getByAltText('Uploaded preview: flood-street.png')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Remove flood-street.png' }));
    expect(screen.queryByAltText('Uploaded preview: flood-street.png')).not.toBeInTheDocument();
    expect(revokeObjectUrlSpy).toHaveBeenCalledWith('blob:mock-preview-url');
  });

  it('handles microphone permission denial gracefully', async () => {
    Object.defineProperty(globalThis, 'MediaRecorder', {
      configurable: true,
      writable: true,
      value: class MockMediaRecorder {},
    });

    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: {
        getUserMedia: vi
          .fn()
          .mockRejectedValue(new DOMException('Permission denied', 'NotAllowedError')),
      },
    });

    render(
      <AnalyzePage
        onReportGenerated={vi.fn()}
        onNavigate={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Start voice note/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/Microphone permission was denied/i);
    });
  });
});
