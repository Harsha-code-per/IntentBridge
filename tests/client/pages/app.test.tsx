// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../../../src/client/App';
import { installBrowserFakes } from '../browser-fakes';

beforeEach(() => {
  installBrowserFakes();
  window.scrollTo = vi.fn();
});
/** Renders the app on /app and waits for the lazily loaded bridge page. */
async function renderBridge(): Promise<void> {
  render(<App />);
  await screen.findByRole('textbox', { name: 'Describe it in your own words' });
}

afterEach(() => {
  cleanup();
  window.history.pushState(null, '', '/');
  vi.unstubAllGlobals();
});

describe('landing page', () => {
  it('shows the promise, today’s count and a call-112 link', async () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Untangle the worst minute of someone’s day.',
    );
    expect(screen.getByRole('link', { name: 'Call 112 now' })).toHaveAttribute('href', 'tel:112');
    expect(screen.getByRole('img', { name: /tangled lifeline/ })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'What comes back, in seconds' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('article', { name: 'Example plan for a stroke' })).toBeInTheDocument();
    const hero = screen.getByRole('region', { name: /Untangle/ });
    expect(hero.style.getPropertyValue('--loose')).toBe('1.000');
    expect(await screen.findByText('12 situations bridged today')).toBeInTheDocument();
  });

  it('switches the whole interface to Hindi and Bengali', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'हिन्दी' }));
    expect(document.documentElement.lang).toBe('hi');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('उलझन सुलझाइए।');
    await user.click(screen.getByRole('button', { name: 'বাংলা' }));
    expect(screen.getByRole('button', { name: 'বাংলা' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('opens the bridge without a reload and follows back navigation', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('link', { name: 'Open the bridge' }));
    expect(window.location.pathname).toBe('/app');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'What is happening?' }),
    ).toBeInTheDocument();
    window.history.pushState(null, '', '/');
    window.dispatchEvent(new PopStateEvent('popstate'));
    expect(await screen.findByText('of someone’s day.')).toBeInTheDocument();
  });
});

describe('bridge page', () => {
  beforeEach(() => {
    window.history.pushState(null, '', '/app');
  });

  it('refuses an empty form with a focused, linked error summary', async () => {
    const user = userEvent.setup();
    await renderBridge();
    await user.type(screen.getByLabelText('Started how many minutes ago?'), 'soon');
    await user.click(screen.getByRole('button', { name: 'Get the next steps' }));
    const summary = screen.getByRole('alert');
    expect(summary).toHaveFocus();
    expect(screen.getByRole('link', { name: /Describe what is happening/ })).toHaveAttribute(
      'href',
      '#intake-text',
    );
    expect(screen.getByRole('textbox', { name: 'Describe it in your own words' })).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    expect(
      screen.getByRole('textbox', { name: 'Started how many minutes ago?' }),
    ).toHaveAccessibleDescription(/whole number/);
  });

  it('turns a typed message into a focused plan with calls, steps, proof and a handoff', async () => {
    const user = userEvent.setup();
    await renderBridge();
    await user.type(
      screen.getByLabelText('Describe it in your own words'),
      "Papa can't lift his right arm, takes Ecosprin 75",
    );
    await user.click(screen.getByRole('radio', { name: 'Family' }));
    await user.click(screen.getByRole('button', { name: 'Get the next steps' }));
    const headline = await screen.findByRole('heading', {
      name: 'Act now: Stroke signs (F.A.S.T.)',
    });
    await waitFor(() => {
      expect(headline).toHaveFocus();
    });
    expect(screen.getByRole('link', { name: '108 Ambulance' })).toHaveAttribute('href', 'tel:108');
    expect(screen.getByRole('meter', { name: 'Urgency' })).toHaveValue(89);
    expect(
      screen
        .getAllByRole('listitem')
        .some((li) => li.textContent.includes('Give no food or water.')),
    ).toBe(true);
    expect(screen.getByText("can't lift his right arm", { selector: 'mark' })).toBeInTheDocument();
    expect(screen.getByText('Myth: toothpaste on a burn')).toBeInTheDocument();
    expect(screen.getByText('Read by Gemini, checked by the rules engine')).toBeInTheDocument();
    const writeText = vi.spyOn(navigator.clipboard, 'writeText');
    await user.click(screen.getByRole('button', { name: 'Copy for the doctor' }));
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining('Medicines: Ecosprin 75'));
    expect(await screen.findAllByText('Copied')).not.toHaveLength(0);
    await user.click(screen.getByRole('button', { name: 'Start again' }));
    expect(screen.getByLabelText('Describe it in your own words')).toHaveValue('');
    expect(screen.getByLabelText('Describe it in your own words')).toHaveFocus();
  });

  it('runs an example in one tap and keeps the other examples below the form', async () => {
    const user = userEvent.setup();
    await renderBridge();
    await user.click(screen.getByRole('button', { name: /Papa can’t lift his arm/ }));
    expect(await screen.findByRole('heading', { name: /Stroke signs/ })).toBeInTheDocument();
    expect(
      screen.getByLabelText<HTMLTextAreaElement>('Describe it in your own words').value,
    ).toContain('Papa is 68');
    expect(screen.getByRole('button', { name: /Bike accident on the highway/ })).toBeEnabled();
  });

  it('says what to do when the service is busy or unreachable', async () => {
    vi.stubGlobal('fetch', () => Promise.resolve(new Response('{}', { status: 429 })));
    const user = userEvent.setup();
    await renderBridge();
    await user.type(screen.getByLabelText('Describe it in your own words'), 'help');
    await user.click(screen.getByRole('button', { name: 'Get the next steps' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/Too many requests/);
    expect(screen.getByRole('link', { name: '112' })).toHaveAttribute('href', 'tel:112');
  });
});
