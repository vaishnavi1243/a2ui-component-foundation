import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button, ButtonVariant } from '.';

describe('Button', () => {
  it('is a plain button that does not submit a form unless asked', () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('type', 'button');
  });

  it('calls its handler and carries its test id', async () => {
    const onClick = vi.fn<() => void>();
    render(
      <Button onClick={onClick} testId="save">
        Save
      </Button>,
    );
    await userEvent.setup().click(screen.getByTestId('save'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('names only theme tokens, never a colour value', () => {
    render(<Button variant={ButtonVariant.Outline}>Edit</Button>);
    const classes = screen.getByRole('button').className;
    expect(classes).toContain('border-border');
    expect(classes).not.toMatch(/#[0-9a-f]{3,6}|rgb\(/i);
  });

  it('does not act while disabled', async () => {
    const onClick = vi.fn<() => void>();
    render(
      <Button onClick={onClick} disabled>
        Save
      </Button>,
    );
    await userEvent.setup().click(screen.getByRole('button'));
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe('Button without a CSS reset', () => {
  it('sets its own border and background, so a browser default never shows through', () => {
    render(<Button variant={ButtonVariant.Ghost}>Plain</Button>);
    const classes = screen.getByRole('button').className;
    expect(classes).toContain('border-transparent');
    expect(classes).toContain('bg-transparent');
  });

  it('lets a variant replace that default', () => {
    render(<Button>Primary</Button>);
    expect(screen.getByRole('button').className).toContain('bg-primary');
    expect(screen.getByRole('button').className).not.toContain('bg-transparent');
  });
});
