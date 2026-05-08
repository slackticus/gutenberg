import { Tooltip as _Tooltip } from '@base-ui/react/tooltip';
import { forwardRef } from '@wordpress/element';
import type { PortalProps } from './types';
import { getWpCompatOverlaySlot } from '../utils/wp-compat-overlay-slot';

/**
 * Root element that portals `Tooltip` floating content. Pass to
 * `Tooltip.Popup`'s `portal` prop. When `portal` is omitted, `Tooltip.Popup`
 * uses this component with default props.
 *
 * Defaults the `container` prop to the `@wordpress/ui` compat overlay slot
 * (when the runtime opts in via WordPress detection or the explicit window
 * flag), so leaf Tooltips reliably stack above `@wordpress/components`
 * overlays in mixed-library compositions. A caller-supplied `container`
 * always wins — `{ ...props }` is spread *after* the default.
 */
const Portal = forwardRef< HTMLDivElement, PortalProps >(
	function TooltipPortal( props, ref ) {
		const defaultContainer = getWpCompatOverlaySlot() ?? undefined;
		return (
			<_Tooltip.Portal
				container={ defaultContainer }
				{ ...props }
				ref={ ref }
			/>
		);
	}
);

export { Portal };
