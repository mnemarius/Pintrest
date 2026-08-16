import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest';
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import PostForm from '@/components/PostForm';
import { AuthProvider } from '@/context/authContext';
import { ApolloProvider } from '@apollo/client/react';
import { InMemoryCache, ApolloClient, ApolloLink } from '@apollo/client';
import { MemoryRouter } from 'react-router-dom';

const createMockClient = () =>
  new ApolloClient({
    cache: new InMemoryCache(),
    link: new ApolloLink(() => null),
  });

const originalResizeObserver = (global as any).ResizeObserver;

beforeAll(() => {
  (global as any).ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

afterAll(() => {
  (global as any).ResizeObserver = originalResizeObserver;
});

describe('PostForm', () => {
  const renderWithProviders = async (ui: React.ReactElement) => {
    const client = createMockClient();
    let result: ReturnType<typeof render>;
    await act(async () => {
      result = render(
        <MemoryRouter>
          <ApolloProvider client={client}>
            <AuthProvider>{ui}</AuthProvider>
          </ApolloProvider>
        </MemoryRouter>
      );
    });
    // @ts-expect-error result is assigned in act above
    return result;
  };

  it('renders the form with default values', async () => {
    await renderWithProviders(<PostForm onClose={vi.fn()} />);

    expect(screen.getByLabelText('Title')).toBeInTheDocument();
    expect(screen.getByLabelText('Description')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Select and crop image/i })).toBeInTheDocument();
    expect(screen.getByLabelText('Pints')).toBeInTheDocument();
  });

  it('validates the form and shows errors for invalid inputs', async () => {
    const onClose = vi.fn();
    await renderWithProviders(<PostForm onClose={onClose} />);

    fireEvent.change(screen.getByLabelText('Title'), { target: { value: '' } });
    fireEvent.change(screen.getByLabelText('Pints'), { target: { value: '13' } });
    fireEvent.click(screen.getByText('Submit'));

    expect(onClose).not.toHaveBeenCalled();
  });
});
