// Fix dragdroptouch type

declare module "@dragdroptouch/drag-drop-touch" {
    export function enableDragDropTouch(
        dragRoot?: HTMLElement | Document,
        dropRoot?: HTMLElement | Document,
        options?: Record<string, unknown>
    ): void;
}