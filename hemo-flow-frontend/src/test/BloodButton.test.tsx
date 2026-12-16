import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { BloodButton } from '../components/BloodButton';

describe('BloodButton', () => {
  it('renders children, triggers glowing click ripple, and fires onClick', () => {
    const handleClick = vi.fn();
    render(<BloodButton onClick={handleClick}>Authorize Access</BloodButton>);

    const button = screen.getByRole('button', { name: 'Authorize Access' });
    expect(button).toBeInTheDocument();
    expect(button.className).toContain('focus-visible:ring-[#DC2626]');
    expect(button.className).toContain('hover:shadow-');

    fireEvent.click(button, { clientX: 40, clientY: 16 });

    expect(handleClick).toHaveBeenCalledTimes(1);
    expect(screen.getAllByTestId('blood-ripple').length).toBeGreaterThanOrEqual(1);
  });

  it('prevents interaction and hides ripple when disabled or loading', () => {
    const handleClick = vi.fn();
    render(
      <BloodButton disabled loading onClick={handleClick}>
        Processing
      </BloodButton>
    );

    const button = screen.getByRole('button', { name: 'Processing' });
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(handleClick).not.toHaveBeenCalled();
    expect(screen.queryByTestId('blood-ripple')).not.toBeInTheDocument();
  });
});
