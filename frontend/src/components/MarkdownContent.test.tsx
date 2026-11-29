import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MarkdownContent } from './MarkdownContent';

describe('MarkdownContent', () => {
  it('renders markdown formatting and safe links', () => {
    render(
      <MarkdownContent content={'**Gras** et [lien](https://example.com)'} />,
    );

    expect(screen.getByText('Gras').tagName).toBe('STRONG');
    const link = screen.getByRole('link', { name: 'lien' });
    expect(link).toHaveAttribute('href', 'https://example.com');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('renders inline and display LaTeX formulas', () => {
    const { container } = render(
      <MarkdownContent
        content={'Inline $E = mc^2$ et bloc\n\n$$\\frac{a}{b}\n$$'}
      />,
    );

    expect(container.querySelector('.katex')).not.toBeNull();
    expect(container.querySelector('.katex-display')).not.toBeNull();
  });

  it('renders GitHub-style tables', () => {
    render(<MarkdownContent content={'| A | B |\n| --- | --- |\n| 1 | 2 |'} />);

    expect(screen.getByRole('table')).toBeInTheDocument();
  });

  it('does not render raw HTML from the message', () => {
    const { container } = render(
      <MarkdownContent content={'<img src=x onerror="alert(1)" />'} />,
    );

    expect(container.querySelector('img')).toBeNull();
  });
});
