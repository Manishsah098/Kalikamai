import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Badge, Button, EmptyState } from '../components/ui';
import { SafeHtml } from '../components/common';
import { ToastProvider } from '../context/ToastContext';
import { VolunteerForm } from '../components/forms';
import NotFoundPage from '../pages/public/NotFoundPage';
import { formatEmploymentType, formatFileSize, resolveAssetUrl, truncate } from '../utils/format';

describe('Kalikamai Frontend Components & Utils', () => {
  it('renders Button and Badge components properly', () => {
    render(
      <div>
        <Button>Support Us</Button>
        <Badge color="emerald">Published</Badge>
      </div>
    );
    expect(screen.getByRole('button', { name: 'Support Us' })).toBeInTheDocument();
    expect(screen.getByText('Published')).toBeInTheDocument();
  });

  it('renders EmptyState message', () => {
    render(<EmptyState title="No items" description="Try again later." />);
    expect(screen.getByText('No items')).toBeInTheDocument();
    expect(screen.getByText('Try again later.')).toBeInTheDocument();
  });

  it('sanitizes XSS payloads in SafeHtml', () => {
    const { container } = render(
      <SafeHtml html='<p>Safe text</p><script>window.hacked=true</script><img src="x" onerror="window.hacked=true" />' />
    );
    expect(container.textContent).toContain('Safe text');
    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('img')?.getAttribute('onerror')).toBeNull();
  });

  it('renders VolunteerForm fields correctly', () => {
    render(
      <ToastProvider>
        <VolunteerForm />
      </ToastProvider>
    );
    expect(screen.getByLabelText(/Full Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email Address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Phone Number/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Submit Volunteer Application/i })).toBeInTheDocument();
  });

  it('renders NotFoundPage with link home', () => {
    render(
      <MemoryRouter>
        <NotFoundPage />
      </MemoryRouter>
    );
    expect(screen.getByText('404')).toBeInTheDocument();
    expect(screen.getByText('Page Not Found')).toBeInTheDocument();
  });

  it('formats utilities correctly', () => {
    expect(formatEmploymentType('FULL_TIME')).toBe('Full Time');
    expect(formatFileSize(1536)).toBe('1.5 KB');
    expect(resolveAssetUrl('assets/logo.jpeg')).toBe('/assets/logo.jpeg');
    expect(resolveAssetUrl('https://res.cloudinary.com/demo/image.jpg')).toBe('https://res.cloudinary.com/demo/image.jpg');
    expect(truncate('<p>Hello World from Kalikamai Youth Society</p>', 12)).toBe('Hello World…');
  });
});
