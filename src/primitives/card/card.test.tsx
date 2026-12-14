import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Card } from '.';

describe('Card', () => {
  it('shows its content and takes extra classes without losing its own', () => {
    render(
      <Card className="gap-1" testId="kpi">
        Revenue
      </Card>,
    );
    const card = screen.getByTestId('kpi');
    expect(card).toHaveTextContent('Revenue');
    expect(card.className).toContain('var(--card)');
    expect(card.className).toContain('gap-1');
  });
});
