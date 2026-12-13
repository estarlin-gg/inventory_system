/**
 * Compatibility shim for @material-tailwind/react@2.
 *
 * The library ships type definitions generated against React 18 DOM types.
 * React 19 removed a few legacy DOM event props, which makes the generic
 * `React.ComponentProps<...>` based component types fail to resolve. Declaring
 * them as optional keeps the library fully typed without changing runtime
 * behaviour.
 */
import "react";

declare module "react" {
  interface DOMAttributes<T> {
    onPointerEnterCapture?: React.PointerEventHandler<T>;
    onPointerLeaveCapture?: React.PointerEventHandler<T>;
    onResize?: ReactEventHandler<T>;
    onResizeCapture?: ReactEventHandler<T>;
  }

  // The generic must match React's declaration for interface merging.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface HTMLAttributes<T> {
    placeholder?: string;
  }
}
