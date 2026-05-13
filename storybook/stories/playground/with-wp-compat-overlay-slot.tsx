import { useLayoutEffect } from '@wordpress/element';
import { useEnableWpCompatOverlaySlot } from '@wordpress/ui';
import type { Decorator } from '@storybook/react-vite';

/**
 * Storybook decorator that opts a single story into the `@wordpress/ui`
 * compat overlay slot, scoped to its lifetime via a layout effect so
 * navigating away from the decorated story closes the gate again.
 *
 * Combines two opt-in surfaces:
 *
 * - `useEnableWpCompatOverlaySlot()` during render — sets the gate
 *   early enough that descendants in the same render pass (Tooltip's
 *   `Portal`, which reads the helper on every render) see it on first
 *   mount.
 * - A layout-effect mount/cleanup pair — the public hook is one-way by
 *   design (shared infrastructure shouldn't be turned off by any one
 *   component), but Storybook needs the opposite: navigating to an
 *   un-decorated story has to close the gate. Cleanup deletes the
 *   internal flag; mount re-asserts it so React 18 StrictMode's
 *   mount→cleanup→remount cycle ends with the flag set (otherwise leaf
 *   overlays that mount *later* — the playground's Modal-Tooltip —
 *   would find the gate closed). Real consumers don't have this
 *   fragility because they never unmount the opt-in; this is a
 *   Storybook accommodation kept local to the decorator.
 *
 * The cleanup deliberately does *not* detach the slot DOM node — empty
 * leftover slots are harmless (zero-content fixed-position shell), and
 * detaching mid-life would orphan still-mounted popups whose Portal
 * captured the slot reference at render time.
 *
 * Kept private to the playground stories rather than exported from
 * `@wordpress/ui` or shared via `storybook/decorators/`: the decorator
 * mutates a window-level flag that's process-wide across the preview
 * iframe, so applying it to per-component stories leaks the opt-in
 * into every sibling story rendered on the same Storybook autodocs
 * page. Living next to the single story that needs it keeps the
 * surface area minimal and the leak-blast-radius to the playground.
 */
export const WithWpCompatOverlaySlot: Decorator = ( Story ) => {
	useEnableWpCompatOverlaySlot();

	useLayoutEffect( () => {
		const internalWindow = window as {
			__wpUiCompatOverlaySlotEnabled?: boolean;
		};
		internalWindow.__wpUiCompatOverlaySlotEnabled = true;
		return () => {
			delete ( window as { __wpUiCompatOverlaySlotEnabled?: boolean } )
				.__wpUiCompatOverlaySlotEnabled;
		};
	}, [] );

	return <Story />;
};
