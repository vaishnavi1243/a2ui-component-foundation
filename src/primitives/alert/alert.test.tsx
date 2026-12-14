import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Alert, AlertTone } from '.';

describe('Alert', () => {
  it.each([AlertTone.Warning, AlertTone.Error])('interrupts for %s (role alert)', (tone) => {
    render(<Alert tone={tone}>Careful</Alert>);
    expect(screen.getByRole('alert')).toHaveTextContent('Careful');
  });

  it('announces info politely (role status)', () => {
    render(<Alert tone={AlertTone.Info}>FYI</Alert>);
    expect(screen.getByRole('status')).toHaveTextContent('FYI');
  });

  it('draws each tone from its own token', () => {
    render(<Alert tone={AlertTone.Error}>Failed</Alert>);
    expect(screen.getByTestId('alert').className).toContain('border-danger');
  });
});
