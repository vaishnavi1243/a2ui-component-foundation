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

  it.each([
    [AlertTone.Info, 'border-l-primary'],
    [AlertTone.Warning, 'border-dashed'],
    [AlertTone.Error, 'bg-danger'],
  ])('shows %s by its own edge and fill, from palette tokens only', (tone, expected) => {
    render(<Alert tone={tone}>Message</Alert>);
    const classes = screen.getByTestId('alert').className;
    expect(classes).toContain(expected);
    expect(classes).not.toMatch(/#[0-9a-f]{3,6}|rgb\(/i);
  });

  it('wraps the message in a body so a project can place an action beside it', () => {
    render(<Alert tone={AlertTone.Info}>Hello</Alert>);
    expect(screen.getByTestId('alert-message')).toHaveTextContent('Hello');
    expect(screen.getByTestId('alert-body')).toContainElement(screen.getByTestId('alert-message'));
  });
});
