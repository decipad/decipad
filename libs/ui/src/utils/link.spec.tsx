import { docs } from '@decipad/routing';
import { mockConsoleError } from '@decipad/testutils';
import { css } from '@emotion/react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FC } from 'react';
import { MemoryRouter, useLocation, useNavigate } from 'react-router-dom';
import { Anchor, resolveHref } from './link';

describe('resolveHref', () => {
  it.each`
    externalHref                                                                  | resolvedHref
    ${`https://example.com/`}                                                     | ${`https://example.com/`}
    ${`//example.com/`}                                                           | ${`${window.location.protocol}//example.com/`}
    ${`//${window.location.hostname}:${Number(window.location.port || 80) - 1}/`} | ${`${window.location.protocol}//${window.location.hostname}:${Number(window.location.port || 80) - 1}/`}
    ${`mailto:test@${window.location.hostname}`}                                  | ${`mailto:test@${window.location.hostname}`}
  `(
    "considers an href to '$externalHref' external and resolves it fully",
    ({ externalHref, resolvedHref }) => {
      const { internal, resolved } = resolveHref(externalHref);
      expect(internal).toBe(false);
      expect(resolved).toBe(resolvedHref);
    }
  );

  it.each`
    internalHref                                                                  | strippedHref
    ${`${window.location.protocol}//${window.location.host}`}                     | ${`/`}
    ${`${window.location.protocol}//${window.location.host}/page`}                | ${`/page`}
    ${`//${window.location.host}`}                                                | ${`/`}
    ${`//${window.location.host}/page`}                                           | ${`/page`}
    ${`/`}                                                                        | ${`/`}
    ${`/page`}                                                                    | ${`/page`}
    ${`.`}                                                                        | ${`/`}
    ${`./page`}                                                                   | ${`/page`}
    ${`..`}                                                                       | ${`/`}
    ${`../page`}                                                                  | ${`/page`}
    ${`page`}                                                                     | ${`/page`}
    ${`#`}                                                                        | ${`/`}
    ${`#fragment`}                                                                | ${`/#fragment`}
    ${`?query=123`}                                                               | ${`/?query=123`}
    ${`${window.location.protocol}//${window.location.host}/page?query#fragment`} | ${`/page?query#fragment`}
  `(
    "considers an href to '$internalHref' internal and strips away the beginning",
    ({ internalHref, strippedHref }) => {
      const { internal, resolved } = resolveHref(internalHref);
      expect(internal).toBe(true);
      expect(resolved).toEqual(strippedHref);
    }
  );
});

describe('Anchor', () => {
  it('renders the text in an anchor', () => {
    render(<Anchor href="/">text</Anchor>);
    expect(screen.getByText('text').tagName).toBe('A');
  });

  describe.each`
    contextDescription    | wrapper
    ${'with a router'}    | ${MemoryRouter}
    ${'without a router'} | ${undefined}
  `('$contextDescription', ({ wrapper }) => {
    describe.each`
      linkDescription                | href
      ${'external link'}             | ${'https://example.com/'}
      ${'internal server-side link'} | ${docs({}).$}
      ${'internal server-side link'} | ${docs({}).page({ name: 'example' }).$}
      ${'internal link'}             | ${'/'}
    `("for an $linkDescription to '$href'", ({ href }) => {
      it('applies the href to the anchor', () => {
        render(<Anchor href={href}>text</Anchor>, {
          wrapper,
        });
        const anchor = screen.getByRole('link') as HTMLAnchorElement;
        expect(new URL(anchor.href, window.location.href).href).toBe(
          new URL(href, window.location.href).href
        );
      });
    });

    it('renders an inactive link without an href', () => {
      render(<Anchor href={undefined}>text</Anchor>, {
        wrapper,
      });
      expect(screen.getByText('text', { selector: 'a' })).not.toHaveAttribute(
        'href'
      );
    });
  });

  describe.each`
    linkDescription                | href
    ${'external link'}             | ${'https://example.com/'}
    ${'internal server-side link'} | ${docs({}).$}
    ${'internal server-side link'} | ${docs({}).page({ name: 'example' }).$}
  `('for an $linkDescription to $href', ({ href }) => {
    it('sets the anchor target to open in a new page', () => {
      render(<Anchor href={href}>text</Anchor>);
      const { target } = screen.getByRole('link') as HTMLAnchorElement;
      expect(target).toBe('_blank');
    });

    mockConsoleError();
    it('triggers a full page navigation on click', () => {
      render(<Anchor href={href}>text</Anchor>);
      const anchor = screen.getByRole('link') as HTMLAnchorElement;
      expect(fireEvent.click(anchor)).toBe(true);
    });
  });
  describe('for an external link', () => {
    it('secures the link against third parties', () => {
      render(<Anchor href="https://example.com">text</Anchor>);
      const { relList } = screen.getByRole('link') as HTMLAnchorElement;
      expect(relList).toContain('noreferrer');
      expect(relList).toContain('noopener');
    });
  });
  describe('for an internal serer-side link', () => {
    it('does not secure the link against third parties', () => {
      render(<Anchor href={docs({}).$}>text</Anchor>);
      const { relList } = screen.getByRole('link') as HTMLAnchorElement;
      expect(relList).not.toContain('noreferrer');
      expect(relList).not.toContain('noopener');
    });
  });

  describe.each`
    description           | wrapper
    ${'with a router'}    | ${MemoryRouter}
    ${'without a router'} | ${undefined}
  `('for an internal link $description', ({ wrapper }) => {
    it('does not set the anchor target', () => {
      render(<Anchor href="/">text</Anchor>, {
        wrapper,
      });
      const { target } = screen.getByRole('link') as HTMLAnchorElement;
      expect(target).toBe('');
    });

    it('does not secure the link against third parties', () => {
      render(<Anchor href="/">text</Anchor>, { wrapper });
      const { relList } = screen.getByRole('link') as HTMLAnchorElement;
      expect(relList).not.toContain('noreferrer');
      expect(relList).not.toContain('noopener');
    });
  });

  describe('for an internal link with a router', () => {
    mockConsoleError();
    it('does not trigger a full page navigation on click', () => {
      render(
        <Anchor
          href={`${window.location.protocol}//${window.location.host}/page?query#fragment`}
        >
          text
        </Anchor>,
        { wrapper: MemoryRouter }
      );
      const anchor = screen.getByRole('link') as HTMLAnchorElement;
      expect(fireEvent.click(anchor)).toBe(false);
    });

    it('smoothly scrolls the anchor referenced by the fragment into view', async () => {
      render(
        <>
          <Anchor href={`#fragment`}>text</Anchor>
          <main id="fragment">text</main>
        </>,
        { wrapper: MemoryRouter }
      );
      const main = screen.getByRole('main');
      const spyScrollIntoView = jest.spyOn(main, 'scrollIntoView');

      await userEvent.click(screen.getByRole('link'));
      await waitFor(() =>
        expect(spyScrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth' })
      );
    });

    describe('and active styles', () => {
      it('applies the active styles only when on the right page', async () => {
        render(
          <MemoryRouter>
            <Anchor href="/page" activeStyles={css({ color: 'red' })}>
              text
            </Anchor>
          </MemoryRouter>
        );
        expect(getComputedStyle(screen.getByText('text')).color).not.toBe(
          'red'
        );

        await userEvent.click(screen.getByText('text'));
        expect(getComputedStyle(screen.getByText('text')).color).toBe('red');
      });

      it('does not apply the active styles when on a sub page and exact is set', async () => {
        const NavigateToChild: FC = () => {
          const navigate = useNavigate();
          console.error(useLocation());
          return <button onClick={() => navigate('child')}>child</button>;
        };
        render(
          <MemoryRouter initialEntries={['/page']}>
            <Anchor exact href="/page" activeStyles={css({ color: 'red' })}>
              text
            </Anchor>
            <NavigateToChild />
          </MemoryRouter>
        );
        expect(getComputedStyle(screen.getByText('text')).color).toBe('red');

        await userEvent.click(screen.getByText('child'));
        expect(getComputedStyle(screen.getByText('text')).color).not.toBe(
          'red'
        );
      });
    });
  });
});
