import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../context/AuthContext';
import { DonorLoginPage } from '../pages/DonorLoginPage';
import { DoctorLoginPage } from '../pages/DoctorLoginPage';

vi.mock('../services/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../services/api')>();
  return {
    ...actual,
    healthApi: {
      getStatus: vi.fn().mockResolvedValue({
        service: 'HEMO-FLOW',
        status: 'CONNECTED',
        port: 8080,
        databaseStatus: 'RUNNING',
        databasePort: 5412,
        databaseName: 'hemoflow_db',
      }),
    },
  };
});

describe('Portal Form Validation', () => {
  it('validates Donor login and registration fields cleanly', async () => {
    render(
      <AuthProvider>
        <MemoryRouter>
          <DonorLoginPage />
        </MemoryRouter>
      </AuthProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: /Enter Donor Portal/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Please enter a valid clinical email address.'
    );

    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: 'vishal@hemoflow.org' },
    });
    fireEvent.change(screen.getByLabelText(/Password/i), {
      target: { value: '123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Enter Donor Portal/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Password must be at least 6 characters.'
    );

    fireEvent.click(screen.getByRole('button', { name: /Register New Donor Account/i }));
    fireEvent.click(screen.getByRole('button', { name: /Register & Enter Portal/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Full name must be at least 2 characters.'
    );
  });

  it('validates Doctor Clinical Command login fields', async () => {
    render(
      <AuthProvider>
        <MemoryRouter>
          <DoctorLoginPage />
        </MemoryRouter>
      </AuthProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: /Authorize & Enter Command Hub/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Valid clinical email address is required.'
    );
  });
});
