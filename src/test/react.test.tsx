// @vitest-environment happy-dom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

interface GreetingProps {
  name: string;
}

function Greeting({ name }: GreetingProps) {
  return <h1>Hello, {name}!</h1>;
}

describe('React + TypeScript test environment', () => {
  it('renders a typed React component', () => {
    render(<Greeting name="Caius" />);
    expect(screen.getByRole('heading', { name: 'Hello, Caius!' })).toBeInTheDocument();
  });
});
